/**
 * Two saved sets of rendered pages, compared line by line.
 *
 * The contract for moving a drop zone's values behind a config
 * (docs/task-contract-dz-config.md, acceptance 1) wants LSPC's pages shown
 * unchanged by each move "by a saved before-and-after comparison, not by
 * eye". scripts/pageText.ts saves what a browser rendered for every page
 * as text files; this module says where two such sets differ, naming the
 * page and the line, so a move that changes one word on one card at one
 * width is found and can be read.
 *
 * Pure: the sets are handed in as name-to-text maps. Reading the files and
 * driving the browser are the script's.
 */

/** A saved set: each file's name ("jumpers@1280.txt") and its text. */
export type PageTexts = Readonly<Record<string, string>>;

/** One line that is on one side only. `line` counts from 1 in that side's
 *  file, so it can be opened and found. */
export interface LineDifference {
  side: 'before' | 'after';
  line: number;
  text: string;
}

export interface PageDifference {
  /** The file's name in both sets. */
  page: string;
  /** `only-before` and `only-after`: the page is in one set and not the
   *  other, which is a difference and never a pass (a page that stopped
   *  rendering would otherwise compare as nothing to report). */
  kind: 'changed' | 'only-before' | 'only-after';
  /** For `changed`: the lines on one side only, in file order, a side's
   *  lines before the other's within each run. */
  lines: LineDifference[];
}

/** The file a page's text is saved under: its name in lower case with
 *  anything but letters and digits as a hyphen, then the viewport's width,
 *  so one page at two widths is two files a listing sorts together. */
export function pageTextName(page: string, width: number, kind: 'text' | 'markup' = 'text'): string {
  const slug = page
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${slug}@${width}.${kind === 'text' ? 'txt' : 'dom.txt'}`;
}

/**
 * Text as it is saved: each line without the space at its end, runs of
 * empty lines as one, and none at either end. A browser's `innerText`
 * puts a varying number of empty lines between blocks as their margins
 * change, which is layout and not wording, and a comparison that named
 * those would bury the one line that matters.
 */
export function tidyText(raw: string): string {
  const out: string[] = [];
  for (const line of raw.replace(/\r\n?/g, '\n').split('\n')) {
    const t = line.replace(/[ \t\u00a0]+$/, '');
    if (t === '' && (out.length === 0 || out[out.length - 1] === '')) continue;
    out.push(t);
  }
  while (out.length > 0 && out[out.length - 1] === '') out.pop();
  return out.join('\n');
}

/** Above this many cell pairs two stretches are not aligned line by line
 *  in one table: the table would not fit in memory for two long pages.
 *  They are split first on the lines they share (`anchors`). */
const ALIGN_LIMIT = 4_000_000;

/**
 * Lines to split two long stretches on: those that occur exactly once in
 * each, taken in an order that rises in both (the longest such run), so
 * each stretch between two of them can be aligned on its own. A page's
 * markup is mostly lines like these (a card's opening tag, a sentence),
 * so two edits far apart in a 4,500-line file leave thousands of them.
 * Pairs of indices into `a` and `b`, in order.
 */
function anchors(a: readonly string[], a0: number, a1: number, b: readonly string[], b0: number, b1: number): [number, number][] {
  const seenA = new Map<string, number>();
  for (let i = a0; i < a1; i += 1) seenA.set(a[i], seenA.has(a[i]) ? -1 : i);
  const seenB = new Map<string, number>();
  for (let j = b0; j < b1; j += 1) seenB.set(b[j], seenB.has(b[j]) ? -1 : j);
  // The pairs in `a`'s order, then the longest run whose `b` indices rise
  // (patience sorting, with each pile's top and a link back).
  const pairs: [number, number][] = [];
  for (let i = a0; i < a1; i += 1) {
    const j = seenB.get(a[i]);
    if (seenA.get(a[i]) === i && j !== undefined && j >= 0) pairs.push([i, j]);
  }
  const tops: number[] = [];
  const back = new Array<number>(pairs.length).fill(-1);
  for (let k = 0; k < pairs.length; k += 1) {
    let lo = 0;
    let hi = tops.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (pairs[tops[mid]][1] < pairs[k][1]) lo = mid + 1;
      else hi = mid;
    }
    if (lo > 0) back[k] = tops[lo - 1];
    tops[lo] = k;
  }
  const out: [number, number][] = [];
  for (let k = tops.length > 0 ? tops[tops.length - 1] : -1; k >= 0; k = back[k]) out.push(pairs[k]);
  return out.reverse();
}

/** The lines of two texts that are on one side only. Lines the two share
 *  at the start and at the end are set aside first, so an edit to one line
 *  of a long page costs nothing; what is left between is aligned on its
 *  longest common run of lines, so a line added near the top does not
 *  report every line under it as changed. Two stretches too long to align
 *  in one table are split on the lines they share and each part aligned:
 *  until 2026-12-02 they were reported whole, so three small edits to a
 *  page's markup read as "4472 lines differ" with unchanged lines printed
 *  (the review of that day). */
export function diffLines(before: string, after: string): LineDifference[] {
  const a = before.split('\n');
  const b = after.split('\n');
  const out: LineDifference[] = [];
  const onlyBefore = (i: number): void => void out.push({ side: 'before', line: i + 1, text: a[i] });
  const onlyAfter = (j: number): void => void out.push({ side: 'after', line: j + 1, text: b[j] });

  /** `a[a0..a1)` against `b[b0..b1)`, appended to `out` in file order. */
  const range = (a0In: number, a1In: number, b0In: number, b1In: number): void => {
    let a0 = a0In;
    let b0 = b0In;
    let a1 = a1In;
    let b1 = b1In;
    while (a0 < a1 && b0 < b1 && a[a0] === b[b0]) {
      a0 += 1;
      b0 += 1;
    }
    while (a1 > a0 && b1 > b0 && a[a1 - 1] === b[b1 - 1]) {
      a1 -= 1;
      b1 -= 1;
    }
    const n = a1 - a0;
    const m = b1 - b0;
    if (n === 0 || m === 0) {
      for (let i = a0; i < a1; i += 1) onlyBefore(i);
      for (let j = b0; j < b1; j += 1) onlyAfter(j);
      return;
    }
    if (n * m > ALIGN_LIMIT) {
      const shared = anchors(a, a0, a1, b, b0, b1);
      if (shared.length === 0) {
        // Nothing to split on: two long stretches with no line in common
        // once each. Reported whole, a side at a time.
        for (let i = a0; i < a1; i += 1) onlyBefore(i);
        for (let j = b0; j < b1; j += 1) onlyAfter(j);
        return;
      }
      let ai = a0;
      let bj = b0;
      for (const [i, j] of shared) {
        range(ai, i, bj, j);
        ai = i + 1;
        bj = j + 1;
      }
      range(ai, a1, bj, b1);
      return;
    }
    // The longest common subsequence's lengths, from the end, so the walk
    // below reads forwards and the report comes out in file order.
    const width = m + 1;
    const lcs = new Uint32Array((n + 1) * width);
    for (let i = n - 1; i >= 0; i -= 1) {
      for (let j = m - 1; j >= 0; j -= 1) {
        lcs[i * width + j] =
          a[a0 + i] === b[b0 + j] ? lcs[(i + 1) * width + j + 1] + 1 : Math.max(lcs[(i + 1) * width + j], lcs[i * width + j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (a[a0 + i] === b[b0 + j]) {
        i += 1;
        j += 1;
      } else if (lcs[(i + 1) * width + j] >= lcs[i * width + j + 1]) {
        onlyBefore(a0 + i);
        i += 1;
      } else {
        onlyAfter(b0 + j);
        j += 1;
      }
    }
    for (; i < n; i += 1) onlyBefore(a0 + i);
    for (; j < m; j += 1) onlyAfter(b0 + j);
  };
  range(0, a.length, 0, b.length);
  return out;
}

/** Where two saved sets differ, page by page in name order. An empty
 *  answer means every page is in both and reads the same in both. */
export function comparePageTexts(before: PageTexts, after: PageTexts): PageDifference[] {
  const names = [...new Set([...Object.keys(before), ...Object.keys(after)])].sort();
  const out: PageDifference[] = [];
  for (const page of names) {
    const a = before[page];
    const b = after[page];
    if (a === undefined) out.push({ page, kind: 'only-after', lines: [] });
    else if (b === undefined) out.push({ page, kind: 'only-before', lines: [] });
    else if (a !== b) out.push({ page, kind: 'changed', lines: diffLines(a, b) });
  }
  return out;
}

/** The differences as lines a person reads: the page, then each line with
 *  its side and number. `perPage` caps the lines printed for one page (the
 *  count of the rest is said), since a renamed station changes hundreds. */
export function describeDifferences(differences: readonly PageDifference[], perPage = 40): string[] {
  const out: string[] = [];
  for (const d of differences) {
    if (d.kind === 'only-before') out.push(`${d.page}: in the first set only`);
    else if (d.kind === 'only-after') out.push(`${d.page}: in the second set only`);
    else {
      out.push(`${d.page}: ${d.lines.length} line${d.lines.length === 1 ? '' : 's'} differ`);
      for (const l of d.lines.slice(0, perPage)) out.push(`  ${l.side === 'before' ? '-' : '+'} line ${l.line}: ${l.text}`);
      if (d.lines.length > perPage) out.push(`  ... and ${d.lines.length - perPage} more`);
    }
  }
  return out;
}

/**
 * The verdict on two sets, for the script's exit status. Two empty sets
 * are not "the same": a comparison that found nothing to look at says so
 * and fails, or a wrong folder name would pass every move.
 */
export function pageTextVerdict(before: PageTexts, after: PageTexts): { same: boolean; pages: number; report: string[] } {
  const pages = new Set([...Object.keys(before), ...Object.keys(after)]).size;
  if (Object.keys(before).length === 0 || Object.keys(after).length === 0) {
    return { same: false, pages, report: [`nothing to compare: the ${Object.keys(before).length === 0 ? 'first' : 'second'} set holds no page`] };
  }
  const differences = comparePageTexts(before, after);
  return { same: differences.length === 0, pages, report: describeDifferences(differences) };
}

/**
 * The file of a built site a request's address names, as a path from the
 * site's folder, or why the request is refused. For the local server
 * scripts/pageText.ts serves a build from: a path that ends in a slash is
 * its `index.html`, as GitHub Pages answers.
 *
 * Refused, never resolved: a step up out of the folder, however it is
 * written. The server once compared the joined path with the folder's
 * name as text, so `/../dist-adv2/secret.txt` under `dist` was served
 * from the folder beside it, and an address that could not be decoded
 * threw and ended the run (the review of 2026-12-02).
 */
export function sitePathOf(requestUrl: string): { path: string } | { refused: 'malformed address' | 'outside the site' } {
  let decoded: string;
  try {
    const pathname = /^[^?#]*/.exec(requestUrl)?.[0] ?? '';
    decoded = decodeURIComponent(pathname);
  } catch {
    return { refused: 'malformed address' };
  }
  if (decoded.includes('\0') || decoded.includes('\\')) return { refused: 'malformed address' };
  const steps = decoded.split('/').filter((step) => step !== '' && step !== '.');
  if (steps.includes('..')) return { refused: 'outside the site' };
  return { path: decoded.endsWith('/') || steps.length === 0 ? [...steps, 'index.html'].join('/') : steps.join('/') };
}

/**
 * What is wrong with one page as `save` read it, as lines to print, or
 * none: the reasons a saved page is not a page to compare against.
 *
 * - The crash screen. The app's error boundary catches a render error and
 *   draws a page that says so; nothing is thrown, so a check for script
 *   errors alone saw a healthy page, and two sets that crashed alike
 *   compared "the same" (the review of 2026-12-02). An unguarded read of
 *   a part a config leaves out is exactly what a move would cause.
 * - No text at all.
 * - A script error, or a file of the site's own that was not served.
 */
export function savedPageProblems(p: { name: string; width: number; text: string; crashed: boolean; errors: readonly string[] }): string[] {
  const where = `${p.name} at ${p.width} px`;
  return [
    ...(p.crashed ? [`${where} is the crash screen ("Something went wrong"): the page threw as it rendered`] : []),
    ...(tidyText(p.text) === '' ? [`${where} rendered no text`] : []),
    ...p.errors.map((e) => `${where}: ${e}`),
  ];
}

/**
 * Why `save` will not write into a folder that already holds files, or
 * nothing for an empty one. A set is everything in its folder, so a page
 * that failed to load, a width left off or a page since dropped from the
 * list would leave an earlier run's file standing in for this run's, and
 * `compare` would pass it. The message names the folder and what is in
 * it, so the reader can see it is the folder they meant.
 */
export function usedFolderRefusal(folder: string, names: readonly string[]): string | undefined {
  if (names.length === 0) return undefined;
  const shown = [...names].sort().slice(0, 4).join(', ');
  return `${folder} already holds ${names.length} file${names.length === 1 ? '' : 's'} (${shown}${names.length > 4 ? ', ...' : ''}): save into a new or empty folder, so no file of an earlier run is taken for this one's`;
}
