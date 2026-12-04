import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DZ_CONFIG_ENV, dzConfigForBundle, dzPreviewRefusal, dzRepositoryRoot } from '../src/config/dz/load';
import { DZ_PREVIEW_ENV } from '../src/config/dz/preview';
import lspcJson from '../src/config/dz/lspc.json';
import sdazJson from '../src/config/dz/sdaz.json';
import blankJson from '../src/config/dz/blank.json';

/* What of a config reaches a reader's browser: the values a page prints
 * and nothing else (the build brief's lane E, must-fix 8). No note, since
 * a note is for the reader of the file. No `source` or `caveat` that names
 * a file of this repository, which is private. None of the check, whose
 * field descriptions and fault messages are for someone editing a config
 * and ran to about 20 kB of the script when a card first read `DZ`.
 *
 * Two kinds of check. The object handed to the build is inspected, for
 * each of the three configs. And the site is built, each config in turn,
 * and its script read: until 2026-12-02 nothing held the script's content,
 * so the one line of vite.config.ts that keeps the check out could have
 * been dropped with every test passing. */

const CONFIGS = { lspc: lspcJson, sdaz: sdazJson, blank: blankJson } as const;
type Name = keyof typeof CONFIGS;

/** Every string in a value, with the path it sits at. */
function strings(v: unknown, path = ''): { path: string; value: string }[] {
  if (typeof v === 'string') return [{ path, value: v }];
  if (Array.isArray(v)) return v.flatMap((x, i) => strings(x, `${path}[${i}]`));
  if (typeof v === 'object' && v !== null) return Object.entries(v).flatMap(([k, x]) => strings(x, path === '' ? k : `${path}.${k}`));
  return [];
}

/** A file of this repository named in a string: a path under one of its
 *  folders. An address is not one, whatever its path holds. */
const namesRepoFile = (s: string): boolean => !/^https:\/\//.test(s) && /(^|[^\w/])(docs|scripts|src|tests|relay|public)\/[\w.-]+/.test(s);

describe('the object a build is handed', () => {
  it.each(Object.keys(CONFIGS) as Name[])('%s: holds no note at any depth, and is the file but for its notes', (name) => {
    const handed = dzConfigForBundle(name);
    expect(strings(handed).filter(({ path }) => /(^|\.)note$/.test(path))).toEqual([]);
    expect(JSON.stringify(handed)).not.toContain('"note"');
    // The check hands back an object's own fields before its `source` and
    // `date`, so the two are compared by path and not in the file's order.
    const byPath = (list: { path: string; value: string }[]) => [...list].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
    const written = strings(CONFIGS[name]);
    expect(byPath(strings(handed))).toEqual(byPath(written.filter(({ path }) => !/(^|\.)note$/.test(path))));
  });

  it('names no file of this repository for Skydive Arizona or the sample, and for LSPC only the two write-ups its cards link', () => {
    // LSPC's two are deliberate: each is a document of LSPC's public
    // repository that a card links by this very path (the forecast-gust
    // note and the cloud-cover comparison). Any other path in a printable
    // field would publish the name of a file nobody outside can open.
    const named = (name: Name) => strings(dzConfigForBundle(name)).filter(({ value }) => namesRepoFile(value)).map(({ path, value }) => `${path}: ${value}`);
    expect(named('sdaz')).toEqual([]);
    expect(named('blank')).toEqual([]);
    expect(named('lspc')).toEqual(['extras.comparisons.forecastGust.source: docs/nws-gust-archive.md', 'extras.comparisons.cloudCover.source: docs/cloud-cover-sources.md']);
    // The search finds such a path where there is one: in the files as
    // written, whose notes point into docs/.
    expect(strings(sdazJson).filter(({ value }) => namesRepoFile(value)).length).toBeGreaterThan(5);
    expect(namesRepoFile('IEM (scripts/reportCadence.ts)')).toBe(true);
    expect(namesRepoFile('https://example.org/docs/a.pdf')).toBe(false);
  });

  it('holds no word that marks a choice as waiting on the maintainer', () => {
    for (const name of Object.keys(CONFIGS) as Name[]) {
      expect(strings(dzConfigForBundle(name)).filter(({ value }) => /provisional/i.test(value)), name).toEqual([]);
    }
  });
});

/** Words of the check that a built script must not hold: fault messages,
 *  the error's own name, and sentences of the field list. */
const CHECK_WORDS = [
  'not a field this config has',
  'a misspelling',
  'missing, and required',
  'faults in the config',
  'DzConfigError',
  'expected a whole number',
  'is listed twice',
  'has not come yet',
  'is not JSON',
  // Not the bare "cannot be read": a page of the app's own says that of
  // something else.
  'cannot be read here',
  'names a file in',
  'saved as UTF-16',
  'The version of this shape the file was written to',
  'scope row',
  'Who or what the value came from',
];

/** The longest run of plain characters in a string: what to look for in a
 *  script, where quotation marks may be written another way. */
function plainRun(s: string): string {
  return (s.match(/[A-Za-z0-9 ,.:;()-]+/g) ?? []).reduce((longest, run) => (run.length > longest.length ? run : longest), '').trim();
}

describe('the built site', () => {
  interface Fs {
    mkdirSync(path: string, opts: { recursive: true }): unknown;
    mkdtempSync(prefix: string): string;
    readdirSync(path: string): string[];
    readFileSync(path: string, encoding: 'utf8'): string;
    rmSync(path: string, opts: { recursive: true; force: true }): void;
  }
  let fs: Fs;
  let scratch: string;
  const scripts = {} as Record<Name, string>;
  /** Each build's page, for its Content-Security-Policy. */
  const pages = {} as Record<Name, string>;
  /** What building Skydive Arizona's config with no preview setting did. */
  let refused: unknown;
  /** What a build of LSPC's config with an entry page that does not exist did. */
  let broken: unknown;
  const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
  /** Sets or clears a variable for the builds below, and gives back what it held. */
  const setEnv = (key: string, value: string | undefined): string | undefined => {
    const before = env[key];
    if (value === undefined) delete env[key];
    else env[key] = value;
    return before;
  };

  beforeAll(async () => {
    fs = (await import(/* @vite-ignore */ 'node:' + 'fs')) as unknown as Fs;
    const { build } = await import('vite');
    const root = dzRepositoryRoot();
    fs.mkdirSync(`${root}/.vite`, { recursive: true });
    // Inside the repository and ignored by git; removed after.
    scratch = fs.mkdtempSync(`${root}/.vite/dz-bundle-test-`);
    const before = env[DZ_CONFIG_ENV];
    const previewBefore = env[DZ_PREVIEW_ENV];
    try {
      // Any config but LSPC's with no preview setting: the build must stop
      // (src/config/dz/load.ts, `dzBuild`). Tried first, and kept for the
      // test below to read.
      setEnv(DZ_CONFIG_ENV, 'sdaz');
      setEnv(DZ_PREVIEW_ENV, undefined);
      refused = await build({ root, configFile: `${root}/vite.config.ts`, logLevel: 'silent', build: { outDir: `${scratch}/refused`, emptyOutDir: true, copyPublicDir: false } }).then(
        () => 'built',
        (e: unknown) => e,
      );
      // A build that fails part-way: the hooks that run after a build run
      // after a failed one too, and one of them once replaced the build's
      // own error with its own (the copy of the page to beta/, with no
      // page to copy). Kept for the test below to read.
      setEnv(DZ_CONFIG_ENV, undefined);
      broken = await build({
        root,
        configFile: `${root}/vite.config.ts`,
        logLevel: 'silent',
        build: { outDir: `${scratch}/broken`, emptyOutDir: true, copyPublicDir: false, rollupOptions: { input: `${root}/there-is-no-such-page.html` } },
      }).then(
        () => 'built',
        (e: unknown) => e,
      );
      for (const name of Object.keys(CONFIGS) as Name[]) {
        // vite.config.ts reads the choice from the environment as it
        // loads, and it is loaded afresh for each build. Any config but
        // LSPC's builds only as a preview.
        setEnv(DZ_CONFIG_ENV, name);
        setEnv(DZ_PREVIEW_ENV, name === 'lspc' ? undefined : '1');
        const outDir = `${scratch}/${name}`;
        // The files under public/ are copied as they are and hold no
        // script of the app's, so they are left out: megabytes, each time.
        await build({ root, configFile: `${root}/vite.config.ts`, logLevel: 'silent', build: { outDir, emptyOutDir: true, copyPublicDir: false } });
        const assets = fs.readdirSync(`${outDir}/assets`).filter((f) => f.endsWith('.js'));
        scripts[name] = assets.map((f) => fs.readFileSync(`${outDir}/assets/${f}`, 'utf8')).join('\n');
        pages[name] = fs.readFileSync(`${outDir}/index.html`, 'utf8');
      }
    } finally {
      setEnv(DZ_CONFIG_ENV, before);
      setEnv(DZ_PREVIEW_ENV, previewBefore);
    }
  }, 240_000);

  afterAll(() => {
    fs?.rmSync(scratch, { recursive: true, force: true });
  });

  it('is refused for any config but LSPC’s unless DZ_PREVIEW=1, with the reason and the way to build a preview', () => {
    expect(refused).toBeInstanceOf(Error);
    const message = (refused as Error).message;
    expect(message).toContain(dzPreviewRefusal('src/config/dz/sdaz.json'));
    expect(message).toContain('states LSPC’s limits and facts as that drop zone’s own');
    expect(message).toContain('set DZ_PREVIEW=1');
    // And nothing was written for it.
    expect(fs.readdirSync(scratch)).not.toContain('refused');
  });

  it('fails with its own error when it fails part-way, not with the page copy’s "no such file"', () => {
    expect(broken).toBeInstanceOf(Error);
    const message = String((broken as Error).message) + String((broken as { plugin?: string }).plugin ?? '');
    expect(message).toContain('there-is-no-such-page.html');
    expect(message).not.toContain('copy-page-to-beta');
    expect(message).not.toContain('copyfile');
  });

  it('allows the count address its own config names, and no counter host where the config names none', () => {
    const policy = (name: Name): string => /http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(pages[name])?.[1] ?? '';
    expect(policy('lspc')).toContain('img-src ');
    expect(policy('lspc')).toContain(' https://amelia-m.goatcounter.com/count;');
    for (const name of ['sdaz', 'blank'] as const) {
      expect(policy(name), name).toContain('img-src ');
      expect(policy(name), name).not.toContain('goatcounter');
      // Nor does the script hold another drop zone's count address to send to.
      expect(scripts[name], name).not.toContain('goatcounter.com/count');
    }
  });

  it('allows the relay’s host only where the build asks the relay for something', () => {
    // LSPC's chain is headed by the relay's TAF station and its reports are
    // from the relay's NBM station; the sample's station is that one too.
    // Skydive Arizona's page asks the relay for nothing.
    // The page writes the policy's quotation marks as character references.
    const connect = (name: Name): string => /connect-src ([^;]*)/.exec(pages[name].replace(/&#39;/g, "'"))?.[1] ?? '';
    expect(connect('lspc')).toContain('https://lspc-taf-relay.amelia-m.workers.dev');
    expect(connect('blank')).toContain('https://lspc-taf-relay.amelia-m.workers.dev');
    expect(connect('sdaz')).toContain('https://api.weather.gov');
    expect(connect('sdaz')).not.toContain('workers.dev');
  });

  it('holds its own config: the name of the drop zone it was built for, and not the other two', () => {
    // So an empty or mis-read script cannot pass the tests below.
    expect(scripts.lspc.length).toBeGreaterThan(100_000);
    expect(scripts.lspc).toContain('Lincoln Sport Parachute Club (Brown');
    expect(scripts.sdaz).toContain('Skydive Arizona');
    expect(scripts.blank).toContain('Sample Drop Zone');
    expect(scripts.lspc).not.toContain('Skydive Arizona');
    expect(scripts.lspc).not.toContain('Sample Drop Zone');
    expect(scripts.sdaz).not.toContain('Sample Drop Zone');
    expect(scripts.sdaz).not.toContain('skydivelspc.com');
    expect(scripts.blank).not.toContain('Skydive Arizona');
    // Skydive Arizona's own words reached its script, as a page will print them.
    expect(scripts.sdaz).toContain('100 jumps required');
    expect(scripts.sdaz).toContain('its briefing on the day is the authority');
  });

  it.each(Object.keys(CONFIGS) as Name[])('%s: holds none of the config’s check', (name) => {
    expect(CHECK_WORDS.filter((words) => scripts[name].includes(words))).toEqual([]);
  });

  it.each(['lspc', 'sdaz'] as const)('%s: holds none of the file’s notes', (name) => {
    const notes = strings(CONFIGS[name])
      .filter(({ path }) => /(^|\.)note$/.test(path))
      .map(({ path, value }) => ({ path, probe: plainRun(value) }));
    expect(notes.length).toBeGreaterThan(15);
    // Each probe is long enough to be the note's and nothing else's.
    expect(notes.filter((n) => n.probe.length < 20)).toEqual([]);
    expect(notes.filter((n) => scripts[name].includes(n.probe))).toEqual([]);
  });

  it('holds no path into this repository from Skydive Arizona’s config', () => {
    expect(scripts.sdaz).not.toContain('docs/sdaz-');
    expect(scripts.sdaz).not.toContain('docs/dz-');
    expect(scripts.sdaz).not.toContain('provisional');
  });
});
