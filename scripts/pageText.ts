/**
 * Save what a browser renders for every page of a built site, and compare
 * two saved sets: the before-and-after proof that a move of a drop zone's
 * values behind its config left the pages as they were
 * (docs/task-contract-dz-config.md, acceptance 1; first used for the move
 * of the place, the stations and the links, 2026-12-02).
 *
 *   BASE_PATH=/ VITE_USE_FIXTURES=true npm run build
 *   npx tsx scripts/pageText.ts save <folder>
 *   npx tsx scripts/pageText.ts compare <folder before> <folder after>
 *
 * `save` serves the build in `dist/` (PAGE_TEXT_DIST names another folder)
 * from this process on a local port, opens each page at 1280 and 390 px
 * with the browser's clock fixed, and writes two files a page and width:
 *
 * - `<page>@<width>.txt`: the tab's title, then the text as a reader sees
 *   it with every fold opened, then what a reader does not see as text and
 *   a config can still change: text drawn inside charts, where each link
 *   leads, each image's address and description, and each spoken label.
 * - `<page>@<width>.dom.txt`: the page's markup, a tag to a line, which
 *   also holds what is neither: where the radar's ring and the jump-run
 *   line are drawn, both worked from the config's coordinates.
 *
 * `save` writes only into a new or empty folder, and says what is in one
 * that is not: a set is everything in its folder, so a file left by an
 * earlier run would stand in for a page this run did not save. It fails,
 * with the page named and no file written for it, on the crash screen
 * (the app's error boundary throws nothing, so a script error alone does
 * not show it), on a page that printed no text, on a script error and on
 * a file of the site's own that was not served. It also writes two notes:
 * `_other-hosts.txt`, each host a page asked for something, and
 * `_set.txt`, what the set was saved from (the config, the clock, the
 * widths, the build's script).
 *
 * `compare` prints each page that differs with the lines at fault and
 * exits 1; it exits 0 only when every page is in both sets and the same in
 * both, and 2 when a set is empty or a folder cannot be read. The hosts
 * each page asked (`_other-hosts.txt`) are compared as a page is, so a
 * card that starts asking a live host is a difference; `_set.txt` is not,
 * and `compare` says when both sets were saved from the same build, which
 * is a comparison of a build with itself.
 *
 * The build must be the fixture build with the base path `/`: the fixtures
 * anchor their hours to the page's clock, so with the clock fixed the same
 * build renders the same text on every run. Requests to any other host are
 * stopped before they leave: an image (the radar loop, a map tile) is
 * answered with a blank one so the card keeps it and its address is saved,
 * and anything else (a live API a card might reach for) is refused. So a
 * run costs no service a request, the pages do not depend on the network,
 * and `_other-hosts.txt` lists what was asked for and stopped here. A
 * request the page's own Content-Security-Policy blocks never reaches
 * this script and is not listed.
 *
 * **What this does not see.** It compares words, addresses and markup at
 * the widths and the clock it is given, with every fold opened. Check by
 * other means, and do not lean on a "the same" for:
 *
 * - styles and colours: the stylesheet is not saved, so a flag turned
 *   from red to green, or a list hidden by a style, compares the same
 *   (compare the built `.css` files byte for byte);
 * - the order of cards on screen where the stylesheet sets it (the text
 *   and the markup are in source order);
 * - whether a fold starts open or closed beyond the `<details>` listed
 *   under "folds as loaded": the trial layout's flag bar is not one;
 * - text shown only at night, or only under some width: one clock and the
 *   widths given. `PAGE_TEXT_CLOCK=2026-10-31T04:45:00Z` is 11:45 PM
 *   Central, and `PAGE_TEXT_WIDTHS=320` the narrowest phone; each is a
 *   further save and compare;
 * - the states a card reaches only after a tap (a profile, a unit, a
 *   waiver tier, "As Schulze", the banner after "Got it"), an overdue
 *   report, and anything the one set of fixtures never shows;
 * - the page's `<head>` beyond its title (its description, its policy),
 *   browser storage, and the files in `dist/` that no page loads (compare
 *   the two `dist/` folders with `diff -rq`);
 * - the six pages behind the dashboard when opened under `beta/`, an
 *   unknown `#` address, and what a live build asks of which host: the
 *   fixture build makes no request, so an address only a fetch builds is
 *   in no saved file.
 *
 * In the sandbox the browser is named by environment, as for
 * scripts/liveSite.ts:
 *   PLAYWRIGHT_MODULE=/opt/node22/lib/node_modules/playwright/index.mjs
 *   CHROMIUM_PATH=$(find /opt/pw-browsers/chromium-* -maxdepth 3 -type f -name chrome | head -1)
 * PAGE_TEXT_CLOCK (an ISO instant) moves the fixed clock, PAGE_TEXT_PAGES
 * names the pages to save ("Jumpers,About"), PAGE_TEXT_WIDTHS the widths.
 *
 * For another drop zone's build, give `save` the `DZ_CONFIG` the build
 * had (and `DZ_PREVIEW=1`, as the build needed): the browser is put in
 * that config's time zone, as a reader at the drop zone would have it,
 * and `save` stops if the build in the folder is not that config's.
 */
// First, for its effect: the drop zone's config, chosen from the environment
// and handed to the modules below (src/config/dz/forNode.ts).
import '../src/config/dz/forNode';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import { DZ } from '../src/config/dz';
import { PLACES } from '../src/config/places';
import { pageTextName, pageTextVerdict, savedPageProblems, sitePathOf, tidyText, usedFolderRefusal, type PageTexts } from '../src/domain/pageText';
import { trialHash } from '../src/domain/trialNav';

/** Every page of the build: the three tabs, each page behind the
 *  dashboard, the trial layout's pages, and the two pages that are files of
 *  their own under public/. */
const PAGES: { name: string; path: string }[] = [
  { name: 'Jumpers', path: '' },
  { name: 'Pilots', path: '#pilots' },
  { name: 'Canopy', path: '#canopy' },
  { name: 'About', path: '#about' },
  { name: 'Citations', path: '#citations' },
  { name: 'Share', path: '#share' },
  { name: 'Parity', path: '#parity' },
  { name: 'Wind errors', path: '#wind-errors' },
  { name: 'Winds method', path: '#winds-method' },
  ...PLACES.map((p) => ({ name: `Trial ${p.label}`, path: `beta/${trialHash(p.id)}` })),
  { name: 'Trial Pilots', path: 'beta/#pilots' },
  { name: 'Trial Canopy', path: 'beta/#canopy' },
  { name: 'Ceiling errors', path: 'ceiling-errors/index.html' },
  { name: 'Talk', path: 'talk/index.html' },
];
const DEFAULT_WIDTHS = [1280, 390];
// Mid-afternoon in North America on a day the fixtures were not written
// for: daylight, so the night shading and the night flag are not all a
// page shows, and far from midnight in any US zone, so no readout gains a
// weekday at one width's load and not the other's.
const DEFAULT_CLOCK = '2026-10-31T20:00:00Z';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

/**
 * What is read off a page, run inside it. A string and not a function:
 * tsx compiles a function with esbuild's `__name` helper, which the page
 * does not have (scripts/liveSiteDom.ts has the same note).
 */
const READ_PAGE = `(() => {
  const clean = (s) => (s ?? '').replace(/\\s+/g, ' ').trim();
  const attr = (el, name) => el.getAttribute(name) ?? '';
  const drawn = [...document.querySelectorAll('svg text, svg title, svg desc')].map((t) => clean(t.textContent)).filter(Boolean);
  const links = [...document.querySelectorAll('a')].map((a) => clean(a.textContent) + ' -> ' + (a.hasAttribute('href') ? attr(a, 'href') : '(no address)'));
  const images = [...document.querySelectorAll('img, image')].map((i) => (attr(i, 'alt') || '(no description)') + ' -> ' + (attr(i, 'src') || attr(i, 'href')));
  const labels = [...document.querySelectorAll('[aria-label], [title], [placeholder]')].map((e) =>
    [attr(e, 'aria-label'), attr(e, 'title'), attr(e, 'placeholder')].filter(Boolean).map(clean).join(' | '),
  );
  const values = [...document.querySelectorAll('input, select')].map((e) => {
    const name = attr(e, 'aria-label') || attr(e, 'name') || attr(e, 'id') || e.tagName.toLowerCase();
    const options = e.tagName === 'SELECT' ? ' of [' + [...e.options].map((o) => clean(o.textContent)).join(', ') + ']' : '';
    return clean(name) + ' = ' + (e.type === 'checkbox' || e.type === 'radio' ? String(e.checked) : e.value) + options;
  });
  const markup = document.body.outerHTML.replace(/></g, '>\\n<');
  const crashed = document.querySelector('.crash') !== null;
  return { title: document.title, text: document.body.innerText, drawn, links, images, labels, values, markup, crashed };
})()`;

/** Every fold opened, so the text behind "Stats for nerds", a reading key
 *  or the note's closed section is saved with the rest: most of what a
 *  config changes there is one station's figures. The property is set and
 *  the event the app listens for is the browser's own. */
const OPEN_FOLDS = `(() => { for (const d of document.querySelectorAll('details')) d.open = true; })()`;

/** Each `<details>` as the page loaded it, before any is opened: its
 *  summary's words and whether it was open. Which folds start open is
 *  part of what a page shows (a warning may not sit in a closed one). */
const READ_FOLDS = `[...document.querySelectorAll('details')].map((d) => (d.querySelector('summary')?.textContent ?? '(no summary)').replace(/\\s+/g, ' ').trim() + ': ' + (d.open ? 'open' : 'closed'))`;

/** A transparent GIF, one pixel square. */
const BLANK_GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

/** As much of Playwright's route as is used here: its types are not
 *  installed beside the scripts. */
interface Route {
  request(): { url(): string; resourceType(): string };
  abort(): Promise<void>;
  continue(): Promise<void>;
  fulfill(answer: { status: number; contentType: string; body: Buffer }): Promise<void>;
}

const HOSTS_FILE = '_other-hosts.txt';
const SET_FILE = '_set.txt';

function fail(message: string): never {
  console.error(message);
  process.exit(2);
}

function readSet(folder: string): PageTexts {
  if (!existsSync(folder) || !statSync(folder).isDirectory()) fail(`not a folder: ${folder}`);
  const out: Record<string, string> = {};
  for (const name of readdirSync(folder).sort()) {
    // The hosts each page asked are compared as a page is: a card that
    // starts asking a live host changes no page's text. The other note
    // (`_set.txt`: which build, when) differs between any two saves.
    if (name.endsWith('.txt') && (!name.startsWith('_') || name === HOSTS_FILE)) out[name] = readFileSync(join(folder, name), 'utf8');
  }
  return out;
}

async function save(folder: string): Promise<void> {
  const dist = resolve(process.env.PAGE_TEXT_DIST ?? 'dist');
  if (!existsSync(join(dist, 'index.html'))) fail(`no built site in ${dist}: run BASE_PATH=/ VITE_USE_FIXTURES=true npm run build first`);
  if (/(src|href)="\/[a-z-]+\/assets\//.test(readFileSync(join(dist, 'index.html'), 'utf8'))) {
    fail(`the site in ${dist} was built for a sub-path: build it with BASE_PATH=/ so it can be served from a local port`);
  }
  const clock = new Date(process.env.PAGE_TEXT_CLOCK ?? DEFAULT_CLOCK);
  if (Number.isNaN(clock.getTime())) fail(`PAGE_TEXT_CLOCK is not an ISO instant: ${process.env.PAGE_TEXT_CLOCK}`);
  const wanted = process.env.PAGE_TEXT_PAGES?.split(',').map((s) => s.trim().toLowerCase());
  const pages = wanted ? PAGES.filter((p) => wanted.includes(p.name.toLowerCase())) : PAGES;
  // Every name must be a page: one that is misspelt was dropped in
  // silence while another matched, and the set came out a page short.
  const unknown = (wanted ?? []).filter((w) => !PAGES.some((p) => p.name.toLowerCase() === w));
  if (unknown.length > 0 || pages.length === 0) fail(`PAGE_TEXT_PAGES names ${unknown.length > 0 ? `no page called ${unknown.join(', ')}` : 'no page'}; the pages are: ${PAGES.map((p) => p.name).join(', ')}`);
  const widths = process.env.PAGE_TEXT_WIDTHS ? process.env.PAGE_TEXT_WIDTHS.split(',').map(Number) : DEFAULT_WIDTHS;
  if (widths.some((w) => !Number.isInteger(w) || w < 200)) fail(`PAGE_TEXT_WIDTHS is not a list of widths: ${process.env.PAGE_TEXT_WIDTHS}`);

  // The build must be the one `DZ_CONFIG` names: the browser is put in
  // that config's time zone and the set is labelled with its name, and a
  // build for another config saved under it would be compared as its.
  const built = readFileSync(join(dist, 'index.html'), 'utf8');
  const scriptName = /src="\/(assets\/[^"]+\.js)"/.exec(built)?.[1];
  if (scriptName === undefined || !existsSync(join(dist, scriptName))) fail(`the page in ${dist} names no script of its own`);
  const nameProbe = (DZ.site.name.match(/[A-Za-z0-9 ,.()-]+/g) ?? []).reduce((longest, run) => (run.length > longest.length ? run : longest), '');
  if (!readFileSync(join(dist, scriptName), 'utf8').includes(nameProbe)) {
    fail(`the site in ${dist} was not built for ${DZ.site.name}: build it and save it under the same DZ_CONFIG`);
  }
  // Only into a new or empty folder (`usedFolderRefusal` has the reason).
  const refusal = existsSync(folder) ? (statSync(folder).isDirectory() ? usedFolderRefusal(folder, readdirSync(folder)) : `${folder} is a file, not a folder`) : undefined;
  if (refusal !== undefined) fail(refusal);

  // A file server for the one folder: a path that ends in a slash is its
  // index.html, and a path with no file is a 404, as GitHub Pages
  // answers. Which file an address names, and that none is outside the
  // folder, is `sitePathOf`.
  const server = createServer((req, res) => {
    const asked = sitePathOf(req.url ?? '/');
    if ('refused' in asked) {
      res.writeHead(asked.refused === 'malformed address' ? 400 : 404, { 'content-type': 'text/plain' }).end(asked.refused);
      return;
    }
    const file = join(dist, asked.path);
    if (!existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
  });
  const port = Number(process.env.PAGE_TEXT_PORT ?? 0);
  await new Promise<void>((done) => {
    // A port already in use is a reason this run cannot start, said as
    // one and with the exit status of a run that could not be made: left
    // uncaught it ended with the status of "a page had a problem".
    server.once('error', (e: NodeJS.ErrnoException) => fail(e.code === 'EADDRINUSE' ? `port ${port} is in use: give PAGE_TEXT_PORT another, or none to have one chosen` : `the local server could not start: ${e.message}`));
    server.listen(port, '127.0.0.1', done);
  });
  const address = server.address();
  if (address === null || typeof address === 'string') fail('the local server gave no port');
  const origin = `http://127.0.0.1:${address.port}`;

  const pw = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
  const browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  mkdirSync(folder, { recursive: true });
  const refused = new Set<string>();
  const answered = new Set<string>();
  const problems: string[] = [];
  let saved = 0;
  try {
    for (const page of pages) {
      for (const width of widths) {
        const ctx = await browser.newContext({ viewport: { width, height: 900 }, timezoneId: DZ.site.timeZone, locale: 'en-US' });
        // The date is fixed and the timers still run: the fixtures take
        // their hours from Date.now() as the page loads, and an age ("12
        // min ago") must not tick over between one run's load and the
        // next's.
        await ctx.clock.setFixedTime(clock);
        await ctx.route('**/*', (route: Route) => {
          const url = route.request().url();
          if (url.startsWith(origin) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
          // Another host's image is answered here with a blank one, so the
          // card keeps the image in the page and its address is saved (the
          // radar loop's and the map tiles' are worked from the config); a
          // refused image is taken out by the card and leaves no trace.
          if (route.request().resourceType() === 'image') {
            answered.add(`${page.name}: ${new URL(url).host}`);
            return route.fulfill({ status: 200, contentType: 'image/gif', body: BLANK_GIF });
          }
          refused.add(`${page.name}: ${new URL(url).host}`);
          return route.abort();
        });
        const p = await ctx.newPage();
        const errors: string[] = [];
        p.on('pageerror', (e: Error) => errors.push(e.message.split('\n')[0]));
        p.on('response', (r: { status(): number; url(): string }) => {
          if (r.status() >= 400 && r.url().startsWith(origin)) errors.push(`${r.status()} ${r.url().slice(origin.length)}`);
        });
        try {
          await p.goto(`${origin}/${page.path}`, { waitUntil: 'load', timeout: 60_000 });
          // Down the page a screen at a time and back, so every lazily
          // loaded image comes into view and is asked for on every run. A
          // jump to the foot skipped the images in the middle of a long
          // page (the jump-run and sectional tiles on Jumpers), so which
          // hosts a page asks was known only for short pages.
          const height: number = await p.evaluate('document.documentElement.scrollHeight');
          for (let y = 0; y <= height; y += 800) {
            await p.evaluate(`window.scrollTo(0, ${y})`);
            await p.waitForTimeout(40);
          }
          await p.waitForTimeout(200);
          await p.evaluate('window.scrollTo(0, 0)');
          await p.waitForFunction('!document.querySelector("li.source.pending")', null, { timeout: 30_000 }).catch(() => undefined);
          const folds: string[] = await p.evaluate(READ_FOLDS);
          await p.evaluate(OPEN_FOLDS);
          // Read until two readings a moment apart agree: a page that is
          // still fetching its own data file reads differently each time.
          let seen = await p.evaluate(READ_PAGE);
          for (let tries = 0; tries < 40; tries += 1) {
            await p.waitForTimeout(400);
            await p.evaluate(OPEN_FOLDS);
            const again = await p.evaluate(READ_PAGE);
            const settled = again.markup === seen.markup;
            seen = again;
            if (settled) break;
            if (tries === 39) problems.push(`${page.name} at ${width} px never settled: its text was still changing after 16 s`);
          }
          const section = (title: string, lines: string[]): string => `--- ${title} ---\n${lines.join('\n')}`;
          const text = [
            `title: ${seen.title}`,
            section('text', [tidyText(seen.text)]),
            section('drawn in charts', seen.drawn),
            section('links', seen.links),
            section('images', seen.images),
            section('labels', seen.labels),
            section('boxes', seen.values),
            section('folds as loaded', folds),
          ].join('\n');
          // The local port is the run's own; the page prints it nowhere a
          // reader sees, but an absolute link in the markup would carry it.
          const local = (s: string): string => s.split(origin).join('http://local');
          const faults = savedPageProblems({ name: page.name, width, text: seen.text, crashed: seen.crashed, errors });
          problems.push(...faults);
          // A crashed or empty page is not written: a file for it would
          // be a page for `compare` to pass against another like it.
          if (seen.crashed || tidyText(seen.text) === '') continue;
          writeFileSync(join(folder, pageTextName(page.name, width)), `${local(text)}\n`);
          writeFileSync(join(folder, pageTextName(page.name, width, 'markup')), `${local(seen.markup)}\n`);
          saved += 1;
        } catch (e) {
          problems.push(`${page.name} at ${width} px could not be read: ${(e as Error).message.split('\n')[0]}`);
        } finally {
          await ctx.close().catch(() => undefined);
        }
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  const hosts = [...[...answered].map((h) => `${h} (an image, answered with a blank one)`), ...[...refused].map((h) => `${h} (refused)`)].sort();
  writeFileSync(join(folder, HOSTS_FILE), `${hosts.join('\n')}\n`);
  writeFileSync(
    join(folder, SET_FILE),
    [
      `drop zone: ${DZ.site.name}`,
      `DZ_CONFIG: ${process.env.DZ_CONFIG ?? '(unset)'}`,
      `build: ${scriptName}`,
      `clock: ${clock.toISOString()}`,
      `zone: ${DZ.site.timeZone}`,
      `widths: ${widths.join(', ')}`,
      `pages: ${pages.map((p) => p.name).join(', ')}`,
      `saved: ${saved} of ${pages.length * widths.length} page loads`,
      '',
    ].join('\n'),
  );
  console.log(`saved ${saved} of ${pages.length * widths.length} page loads to ${folder} (clock ${clock.toISOString()}, zone ${DZ.site.timeZone})`);
  console.log(`${answered.size} page-and-host pairs asked another host for an image and ${refused.size} for anything else, listed in ${join(folder, HOSTS_FILE)}`);
  // A page that threw, or a file of the site's own that was not served, is
  // not a set to compare against: say so and fail, so a broken "before" is
  // not taken for the standard.
  if (problems.length > 0) {
    for (const line of problems) console.error(line);
    process.exit(1);
  }
}

/** A line of a set's own note, or nothing where the set has none (one
 *  saved before the note was written). */
function setNote(folder: string, key: string): string | undefined {
  const file = join(folder, SET_FILE);
  if (!existsSync(file)) return undefined;
  return readFileSync(file, 'utf8')
    .split('\n')
    .find((line) => line.startsWith(`${key}: `))
    ?.slice(key.length + 2);
}

function compare(a: string, b: string): void {
  const verdict = pageTextVerdict(readSet(a), readSet(b));
  // Two saves of one build compare the same whatever changed in the
  // source since: said, so a "the same" is not read as a rebuilt site's.
  const buildA = setNote(a, 'build');
  if (buildA !== undefined && buildA === setNote(b, 'build')) console.log(`note: both sets were saved from the same build (${buildA}), so this compares that build with itself`);
  const zones = [setNote(a, 'drop zone'), setNote(b, 'drop zone')];
  if (zones[0] !== undefined && zones[1] !== undefined && zones[0] !== zones[1]) console.log(`note: the sets are two drop zones' builds (${zones[0]}; ${zones[1]})`);
  for (const line of verdict.report) console.log(line);
  if (verdict.report.length > 0 && verdict.report[0].startsWith('nothing to compare')) process.exit(2);
  console.log(verdict.same ? `the same: ${verdict.pages} files in both sets` : `different: see above (${verdict.pages} files across the two sets)`);
  process.exit(verdict.same ? 0 : 1);
}

const [command, first, second] = process.argv.slice(2);
if (command === 'save' && first && !second) await save(first);
else if (command === 'compare' && first && second) compare(first, second);
else fail('usage: pageText.ts save <folder> | pageText.ts compare <folder before> <folder after>');
