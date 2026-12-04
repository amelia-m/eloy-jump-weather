import { describe, expect, it } from 'vitest';
import { comparePageTexts, describeDifferences, diffLines, pageTextName, pageTextVerdict, tidyText, savedPageProblems, sitePathOf, usedFolderRefusal } from '../src/domain/pageText';

/* The comparison behind "LSPC's pages unchanged" (scripts/pageText.ts
 * saves the sets; docs/task-contract-dz-config.md, acceptance 1). What has
 * to hold: one changed word on one page is found and named with its line,
 * a page missing from either set is a difference, and two empty sets are
 * not "the same". */

describe('diffLines', () => {
  it('names the one changed line of a page, on both sides, by its number', () => {
    const before = ['Surface wind', 'Observed at KPMV (11 mi ENE of the DZ)', '12 kt'].join('\n');
    const after = ['Surface wind', 'Observed at KXYZ (11 mi ENE of the DZ)', '12 kt'].join('\n');
    expect(diffLines(before, after)).toEqual([
      { side: 'before', line: 2, text: 'Observed at KPMV (11 mi ENE of the DZ)' },
      { side: 'after', line: 2, text: 'Observed at KXYZ (11 mi ENE of the DZ)' },
    ]);
  });

  it('reports a line added near the top as that line alone, not every line under it', () => {
    const before = ['a', 'b', 'c', 'd', 'e'].join('\n');
    const after = ['a', 'new', 'b', 'c', 'd', 'e'].join('\n');
    expect(diffLines(before, after)).toEqual([{ side: 'after', line: 2, text: 'new' }]);
  });

  it('reports a line taken out with its number in the first file, and lines after it by their own numbers', () => {
    const before = ['a', 'b', 'c', 'd', 'e'].join('\n');
    const after = ['a', 'c', 'd', 'E'].join('\n');
    expect(diffLines(before, after)).toEqual([
      { side: 'before', line: 2, text: 'b' },
      { side: 'before', line: 5, text: 'e' },
      { side: 'after', line: 4, text: 'E' },
    ]);
  });

  it('lines up what two pages share between two edits, so only the edits are reported', () => {
    const before = ['a', 'b', 'c', 'd', 'e', 'f'].join('\n');
    const after = ['a', 'X', 'b', 'c', 'd', 'Y', 'f'].join('\n');
    expect(diffLines(before, after)).toEqual([
      { side: 'after', line: 2, text: 'X' },
      { side: 'before', line: 5, text: 'e' },
      { side: 'after', line: 6, text: 'Y' },
    ]);
  });

  it('finds nothing in two texts that are the same', () => {
    expect(diffLines('a\nb', 'a\nb')).toEqual([]);
  });

  it('still reports every line of two long pages that share none, without aligning them', () => {
    const before = Array.from({ length: 2100 }, (_, i) => `before ${i}`).join('\n');
    const after = Array.from({ length: 2100 }, (_, i) => `after ${i}`).join('\n');
    const lines = diffLines(before, after);
    expect(lines).toHaveLength(4200);
    expect(lines[0]).toEqual({ side: 'before', line: 1, text: 'before 0' });
    expect(lines[4199]).toEqual({ side: 'after', line: 2100, text: 'after 2099' });
  });
});

describe('comparePageTexts', () => {
  const set = { 'jumpers@1280.txt': 'a\nb', 'about@390.txt': 'x' };

  it('finds no difference between a set and its copy', () => {
    expect(comparePageTexts(set, { ...set })).toEqual([]);
  });

  it('names the page that changed and leaves the others out', () => {
    const d = comparePageTexts(set, { ...set, 'jumpers@1280.txt': 'a\nB' });
    expect(d.map((x) => [x.page, x.kind])).toEqual([['jumpers@1280.txt', 'changed']]);
    expect(d[0].lines).toEqual([
      { side: 'before', line: 2, text: 'b' },
      { side: 'after', line: 2, text: 'B' },
    ]);
  });

  it('counts a page that is in one set only as a difference, either way round', () => {
    const fewer = { 'jumpers@1280.txt': 'a\nb' };
    expect(comparePageTexts(set, fewer).map((x) => [x.page, x.kind])).toEqual([['about@390.txt', 'only-before']]);
    expect(comparePageTexts(fewer, set).map((x) => [x.page, x.kind])).toEqual([['about@390.txt', 'only-after']]);
  });
});

describe('describeDifferences', () => {
  it('prints the page, then each line with its side and number', () => {
    const report = describeDifferences(comparePageTexts({ 'share@390.txt': 'one\ntwo' }, { 'share@390.txt': 'one\n2' }));
    expect(report).toEqual(['share@390.txt: 2 lines differ', '  - line 2: two', '  + line 2: 2']);
  });

  it('caps a page’s lines and says how many it left out', () => {
    const before = Array.from({ length: 10 }, (_, i) => `b${i}`).join('\n');
    const after = Array.from({ length: 10 }, (_, i) => `a${i}`).join('\n');
    const report = describeDifferences(comparePageTexts({ p: before }, { p: after }), 3);
    expect(report).toHaveLength(5);
    expect(report[0]).toBe('p: 20 lines differ');
    expect(report[4]).toBe('  ... and 17 more');
  });

  it('says which set a page is missing from', () => {
    expect(describeDifferences(comparePageTexts({ a: 'x' }, { b: 'x' }))).toEqual(['a: in the first set only', 'b: in the second set only']);
  });
});

describe('pageTextVerdict', () => {
  it('is "the same" only for two sets with pages, the same pages, the same text', () => {
    expect(pageTextVerdict({ a: 'x', b: 'y' }, { a: 'x', b: 'y' })).toEqual({ same: true, pages: 2, report: [] });
    expect(pageTextVerdict({ a: 'x' }, { a: 'X' }).same).toBe(false);
    expect(pageTextVerdict({ a: 'x' }, { a: 'x', b: 'y' }).same).toBe(false);
  });

  it('does not pass two empty sets, or one, and says which holds no page', () => {
    expect(pageTextVerdict({}, {})).toEqual({ same: false, pages: 0, report: ['nothing to compare: the first set holds no page'] });
    expect(pageTextVerdict({ a: 'x' }, {})).toEqual({ same: false, pages: 1, report: ['nothing to compare: the second set holds no page'] });
  });
});

describe('tidyText', () => {
  it('drops the space at a line’s end and folds runs of empty lines into one', () => {
    expect(tidyText('Surface wind  \n\n\n\n12 kt\u00a0\n\t\nCaution\n\n')).toBe('Surface wind\n\n12 kt\n\nCaution');
  });

  it('keeps the space inside and at the start of a line, which is wording', () => {
    expect(tidyText('  - line 2: two  words')).toBe('  - line 2: two  words');
  });
});

describe('pageTextName', () => {
  it('names a page’s two files by the page and the width', () => {
    expect(pageTextName('Trial: Now', 390)).toBe('trial-now@390.txt');
    expect(pageTextName('Wind errors', 1280, 'markup')).toBe('wind-errors@1280.dom.txt');
  });
});

describe('two long files with a few edits far apart', () => {
  // A page's markup runs to 4,500 lines. Until 2026-12-02 two edits far
  // apart left a middle too long to align in one table, and it was
  // reported whole: "4472 lines differ", with unchanged lines printed.
  const lines = Array.from({ length: 4500 }, (_, i) => `<p class="row-${i}">line ${i}</p>`);
  const edited = [...lines];
  edited[40] = '<p class="row-40">a first edit</p>';
  edited[2200] = '<p class="row-2200">a second edit</p>';
  edited[4460] = '<p class="row-4460">a third edit</p>';

  it('are reported as the edited lines and nothing else', () => {
    const d = diffLines(lines.join('\n'), edited.join('\n'));
    expect(d).toEqual([
      { side: 'before', line: 41, text: lines[40] },
      { side: 'after', line: 41, text: edited[40] },
      { side: 'before', line: 2201, text: lines[2200] },
      { side: 'after', line: 2201, text: edited[2200] },
      { side: 'before', line: 4461, text: lines[4460] },
      { side: 'after', line: 4461, text: edited[4460] },
    ]);
  });

  it('keep each side’s own line numbers past a line added between the edits', () => {
    const added = [...edited.slice(0, 1000), '<p>one more</p>', ...edited.slice(1000)];
    const d = diffLines(lines.join('\n'), added.join('\n'));
    expect(d.map((l) => `${l.side} ${l.line}`)).toEqual(['before 41', 'after 41', 'after 1001', 'before 2201', 'after 2202', 'before 4461', 'after 4462']);
  });

  it('are still reported whole, a side at a time, where the two share no line to split on', () => {
    const other = Array.from({ length: 2100 }, (_, i) => `other ${i}`);
    const these = Array.from({ length: 2100 }, (_, i) => `these ${i}`);
    const d = diffLines(these.join('\n'), other.join('\n'));
    expect(d).toHaveLength(4200);
    expect(d.slice(0, 2100).every((l) => l.side === 'before')).toBe(true);
  });

  it('are not split on a line that repeats: with only such lines in common the stretch is reported whole', () => {
    // 2,100 lines a side with a closing tag between each. The tag is in
    // both many times, so it is no place to split (it could pair the wrong
    // two), and nothing else is shared: the fallback, which over-reports
    // and never under-reports.
    const page = (word: string): string => Array.from({ length: 2100 }, (_, i) => (i % 2 === 0 ? `${word} ${i}` : '</div>')).join('\n');
    const d = diffLines(page('before'), page('after'));
    expect(d).toHaveLength(4198);
    expect(d.filter((l) => l.side === 'before')).toHaveLength(2099);
    expect(d.findIndex((l) => l.side === 'after')).toBe(2099);
  });
});

describe('the local server’s rule for which file an address names', () => {
  it('names a file under the site, and a folder’s index.html', () => {
    expect(sitePathOf('/')).toEqual({ path: 'index.html' });
    expect(sitePathOf('/beta/')).toEqual({ path: 'beta/index.html' });
    expect(sitePathOf('/assets/index-abc.js')).toEqual({ path: 'assets/index-abc.js' });
    expect(sitePathOf('/parity/summary.json?x=1#top')).toEqual({ path: 'parity/summary.json' });
    expect(sitePathOf('/a%20b.txt')).toEqual({ path: 'a b.txt' });
    expect(sitePathOf('/./beta/./index.html')).toEqual({ path: 'beta/index.html' });
  });

  it('refuses a step out of the folder, however it is written', () => {
    // `dist` beside `dist-sdaz`: the joined path began with the folder's
    // name, and the file was served.
    for (const url of ['/../dist-adv2/secret.txt', '/..%2fdist-adv2/secret.txt', '/%2e%2e/outside.txt', '/beta/../../outside.txt', '/..']) {
      expect(sitePathOf(url), url).toEqual({ refused: 'outside the site' });
    }
  });

  it('refuses an address that cannot be decoded, where it once threw and ended the run', () => {
    expect(sitePathOf('/%E0%A4%A')).toEqual({ refused: 'malformed address' });
    expect(sitePathOf('/a%00b')).toEqual({ refused: 'malformed address' });
    expect(sitePathOf('/..\\outside.txt')).toEqual({ refused: 'malformed address' });
  });
});

describe('what makes a saved page not a page to compare against', () => {
  const page = { name: 'Share', width: 390, text: 'Share this site\nA code to scan', crashed: false, errors: [] as string[] };

  it('is nothing for a page that rendered', () => {
    expect(savedPageProblems(page)).toEqual([]);
  });

  it('is the crash screen, which throws nothing and has text of its own', () => {
    const problems = savedPageProblems({ ...page, text: 'Something went wrong\nThe dashboard hit an unexpected error', crashed: true });
    expect(problems).toEqual(['Share at 390 px is the crash screen ("Something went wrong"): the page threw as it rendered']);
  });

  it('is a page that printed nothing', () => {
    expect(savedPageProblems({ ...page, text: ' \n\n' })).toEqual(['Share at 390 px rendered no text']);
  });

  it('is each script error and each file of the site’s own not served', () => {
    expect(savedPageProblems({ ...page, errors: ['x is not defined', '404 /parity/summary.json'] })).toEqual(['Share at 390 px: x is not defined', 'Share at 390 px: 404 /parity/summary.json']);
  });
});

describe('a folder that already holds files', () => {
  it('is refused, with the folder and what is in it named', () => {
    expect(usedFolderRefusal('sets/before', ['share@390.txt', '_other-hosts.txt', 'jumpers@1280.txt'])).toBe(
      "sets/before already holds 3 files (_other-hosts.txt, jumpers@1280.txt, share@390.txt): save into a new or empty folder, so no file of an earlier run is taken for this one's",
    );
    const many = usedFolderRefusal('set', ['e', 'd', 'c', 'b', 'a']);
    expect(many).toContain('already holds 5 files (a, b, c, d, ...)');
    expect(usedFolderRefusal('set', ['one'])).toContain('already holds 1 file (one)');
  });

  it('is not refused when it is empty', () => {
    expect(usedFolderRefusal('sets/before', [])).toBeUndefined();
  });
});

describe('which hosts a page asked, saved beside the pages', () => {
  it('is a difference when it changes, though no page’s text does', () => {
    const pages = { 'jumpers@1280.txt': 'the page' };
    const before = { ...pages, '_other-hosts.txt': 'Jumpers: radar.weather.gov (an image, answered with a blank one)\n' };
    const after = { ...pages, '_other-hosts.txt': 'Jumpers: lspc-taf-relay.amelia-m.workers.dev (refused)\nJumpers: radar.weather.gov (an image, answered with a blank one)\n' };
    const verdict = pageTextVerdict(before, after);
    expect(verdict.same).toBe(false);
    expect(verdict.report[0]).toBe('_other-hosts.txt: 1 line differ');
    expect(verdict.report[1]).toBe('  + line 1: Jumpers: lspc-taf-relay.amelia-m.workers.dev (refused)');
  });
});
