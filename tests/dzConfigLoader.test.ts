import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { DZ, DZ_PREVIEW } from '../src/config/dz';
import {
  DZ_CONFIG_DIR,
  DzBuildRefused,
  dzBuild,
  dzChoiceIsLspc,
  dzConfigFile,
  dzConfigForBundle,
  dzConfigPath,
  dzDefines,
  dzPreviewRefusal,
  dzRepositoryRoot,
  readDzConfigFile,
} from '../src/config/dz/load';
import { DZ_PREVIEW_ENV } from '../src/config/dz/preview';
import { deepFreeze, published } from '../src/config/dz/published';
import { dzConfigWatchPlugin, type WatchingServer } from '../src/config/dz/devWatch';
import { DzConfigError, withoutNotes } from '../src/config/dz/shape';
import lspcJson from '../src/config/dz/lspc.json';
import sdazJson from '../src/config/dz/sdaz.json';
import blankJson from '../src/config/dz/blank.json';

/* How a config file is found and read (src/config/dz/index.ts), and what
 * the site is handed (published.ts): the faults the bug hunt of 2026-12-02
 * found by running it. A file is found from the repository and not from
 * wherever the command was started; a Windows editor's byte-order mark is
 * no fault and UTF-16 is one that says so; a file that is not JSON is
 * reported without quoting it; and the config a build gets cannot be
 * changed by the code that reads it. */

/** As much of Node as these tests use. The app's type-check, which the
 *  tests are under, has no Node types. */
interface Fs {
  mkdirSync(path: string, opts: { recursive: true }): unknown;
  mkdtempSync(prefix: string): string;
  writeFileSync(path: string, data: string | Uint8Array): void;
  rmSync(path: string, opts: { recursive: true; force: true }): void;
  existsSync(path: string): boolean;
}
let fs: Fs;
/** A folder of this run's own, inside the repository and ignored by git
 *  (.vite is on the ignore list), made before the tests and removed after. */
let scratch: string;

beforeAll(async () => {
  fs = (await import(/* @vite-ignore */ 'node:' + 'fs')) as unknown as Fs;
  const parent = `${dzRepositoryRoot()}/.vite`;
  fs.mkdirSync(parent, { recursive: true });
  scratch = fs.mkdtempSync(`${parent}/dz-config-test-`);
});
afterAll(() => {
  fs.rmSync(scratch, { recursive: true, force: true });
});

/** Writes a file into the scratch folder and returns its full path. */
function file(name: string, data: string | Uint8Array): string {
  const path = `${scratch}/${name}`;
  fs.writeFileSync(path, data);
  return path;
}

const blankText = JSON.stringify(blankJson, null, 2);

/** Text as UTF-16, low byte first or high byte first, with or without
 *  its byte-order mark. */
function utf16(textOfFile: string, order: 'le' | 'be', mark: boolean): Uint8Array {
  const units = [...(mark ? [0xfeff] : []), ...Array.from(textOfFile, (ch) => ch.charCodeAt(0))];
  const bytes = new Uint8Array(units.length * 2);
  units.forEach((u, i) => {
    bytes[2 * i + (order === 'le' ? 0 : 1)] = u & 0xff;
    bytes[2 * i + (order === 'le' ? 1 : 0)] = u >> 8;
  });
  return bytes;
}

/** The message a read fails with. */
function failure(choice: string): string {
  try {
    readDzConfigFile(choice);
  } catch (e) {
    if (e instanceof DzConfigError) return e.message;
    throw e;
  }
  return 'read without a fault';
}

describe('where a config is looked for', () => {
  it('is the repository, worked from where the module is', () => {
    const root = dzRepositoryRoot();
    expect(fs.existsSync(`${root}/package.json`)).toBe(true);
    expect(fs.existsSync(`${root}/${DZ_CONFIG_DIR}/lspc.json`)).toBe(true);
    expect(dzConfigPath('sdaz')).toBe(`${root}/${DZ_CONFIG_DIR}/sdaz.json`);
    expect(dzConfigPath(undefined)).toBe(`${root}/${DZ_CONFIG_DIR}/lspc.json`);
  });

  it('does not move with the working folder: a run started from elsewhere reads the same files', () => {
    // An editor's test runner, or `vitest --root <repo>` from another
    // folder. Until 2026-12-02 the default config was looked for under
    // the working folder and the run failed before it began.
    const elsewhere = vi.spyOn(process, 'cwd').mockReturnValue(scratch);
    try {
      expect(process.cwd()).toBe(scratch);
      expect(readDzConfigFile('lspc')).toEqual(lspcJson);
      expect(readDzConfigFile(undefined)).toBeDefined();
      // A path in the choice is from the repository's root too.
      expect(readDzConfigFile(`${DZ_CONFIG_DIR}/blank.json`)).toEqual(blankJson);
      expect(dzConfigPath('sdaz')).toBe(`${dzRepositoryRoot()}/${DZ_CONFIG_DIR}/sdaz.json`);
    } finally {
      elsewhere.mockRestore();
    }
  });

  it('takes a full path as it is, and a root where one is given', () => {
    const path = file('mine.json', blankText);
    expect(dzConfigPath(path)).toBe(path);
    expect(readDzConfigFile(path)).toEqual(blankJson);
    expect(readDzConfigFile('mine.json', scratch)).toEqual(blankJson);
  });

  it('takes a ".JSON" ending in capitals as a path, as it takes ".json"', () => {
    expect(dzConfigFile('MINE.JSON')).toBe('MINE.JSON');
    expect(dzConfigFile('mine.json')).toBe('mine.json');
    expect(dzConfigFile('mine')).toBe(`${DZ_CONFIG_DIR}/mine.json`);
  });
});

describe('a file as a Windows editor saves it', () => {
  it('reads a UTF-8 file with a byte-order mark at its head', () => {
    // Notepad's "UTF-8 with BOM". The mark cannot be seen in any editor.
    const marked = new Uint8Array([0xef, 0xbb, 0xbf, ...new TextEncoder().encode(blankText)]);
    expect(readDzConfigFile(file('bom.json', marked))).toEqual(blankJson);
  });

  it('reads one with Windows line ends', () => {
    expect(readDzConfigFile(file('crlf.json', blankText.replace(/\n/g, '\r\n')))).toEqual(blankJson);
  });

  it.each([
    ['low byte first, with its mark', 'le', true],
    ['high byte first, with its mark', 'be', true],
    ['low byte first, with no mark', 'le', false],
    ['high byte first, with no mark', 'be', false],
  ] as const)('refuses a UTF-16 file and says that is what it is: %s', (_what, order, mark) => {
    const path = file(`utf16-${order}-${mark}.json`, utf16(blankText, order, mark));
    const message = failure(path);
    expect(message).toBe(`${path}: the config: is saved as UTF-16, and a config is read as UTF-8: save it again as UTF-8 (in Windows PowerShell 5, \`>\` and Out-File write UTF-16 unless told \`-Encoding utf8\`)`);
  });
});

describe('a file that is not JSON', () => {
  it('is named, and none of its text is printed', () => {
    // The parser's own message opens with the file's first characters,
    // and a build's log is where that would land.
    const path = file('words.json', 'made-up secret words, not a config');
    const message = failure(path);
    expect(message).toBe(`${path}: the config: is not JSON`);
    expect(message).not.toContain('made-up');
  });

  it('says the line and column, and what the parser expected there, where the parser knows', () => {
    // A comma left out after the second line.
    const path = file('comma.json', '{\n  "schema": 1\n  "site": {}\n}');
    const message = failure(path);
    expect(message).toMatch(/: the config: is not JSON at line 3, column 3: the parser expected .+ there$/);
    expect(message).not.toContain('schema');
  });

  it('says so when the file stops early', () => {
    expect(failure(file('cut.json', blankText.slice(0, 40)))).toMatch(/is not JSON/);
    expect(failure(file('empty.json', ''))).toMatch(/: the config: is not JSON: it ends before it is complete$/);
  });
});

describe('a date read from a file, against today', () => {
  const dated = (date: string): string => {
    const c = JSON.parse(blankText);
    Object.assign(c.site.referencePoint, { source: 'a made-up survey', date });
    return JSON.stringify(c);
  };

  it('refuses a day that has not come anywhere', () => {
    const message = failure(file('future.json', dated('2999-01-01')));
    expect(message).toContain('site.referencePoint.date: 2999-01-01 has not come yet');
  });

  it('takes today, and yesterday', () => {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 24 * 3_600_000).toISOString().slice(0, 10);
    expect(failure(file('today.json', dated(today)))).toBe('read without a fault');
    expect(failure(file('yesterday.json', dated(yesterday)))).toBe('read without a fault');
  });
});

describe('the config the code reads', () => {
  /** Every object and list in a value. */
  function* parts(v: unknown): Generator<object> {
    if (typeof v !== 'object' || v === null) return;
    yield v;
    for (const x of Object.values(v)) yield* parts(x);
  }

  it('is frozen all the way down, so no reader of it can change the drop zone for the next', () => {
    // Under Vitest `DZ` is one object for every module in the worker.
    const all = [...parts(DZ)];
    // Every part of it: LSPC's config has dozens, the sample a handful.
    expect(all.length).toBeGreaterThan(DZ_PREVIEW ? 5 : 20);
    expect(all.filter((p) => !Object.isFrozen(p))).toEqual([]);
    expect(() => {
      (DZ.site as { name: string }).name = 'Another Drop Zone';
    }).toThrow(TypeError);
    expect(() => {
      // Adding to it, which a frozen list refuses whatever its length:
      // reversing a list of one, as the sample's is, changes nothing and
      // so does not throw.
      (DZ.stations.reporting.feeds as unknown[]).push({});
    }).toThrow(TypeError);
    // Still the name the chosen config gives (LSPC's, unless the run set another).
    expect(DZ.site.name).toBe(readDzConfigFile().site.name);
  });

  it('is handed to a build without its notes, frozen, and leaves the file as read alone', () => {
    const forBundle = dzConfigForBundle('sdaz');
    expect(forBundle).toEqual(withoutNotes(sdazJson));
    expect(JSON.stringify(forBundle)).not.toContain('"note"');
    expect([...parts(forBundle)].filter((p) => !Object.isFrozen(p))).toEqual([]);
    // The reading itself is not frozen: a script that wants the file as
    // written, notes and all, gets a value of its own.
    expect(Object.isFrozen(readDzConfigFile('sdaz'))).toBe(false);
  });

  it('`published` copies before it freezes, and `deepFreeze` freezes what it is given', () => {
    const original = { name: 'A', note: 'for the file', list: [{ id: 1, note: 'x' }] };
    const out = published(original);
    expect(out).toEqual({ name: 'A', list: [{ id: 1 }] });
    expect(Object.isFrozen(original)).toBe(false);
    expect(Object.isFrozen(out.list[0])).toBe(true);
    expect(deepFreeze(original)).toBe(original);
    expect(Object.isFrozen(original.list)).toBe(true);
  });
});

describe('the dev server, when the chosen config is edited', () => {
  /** A stand-in for Vite's server that records what the plugin does. */
  function server() {
    const watched: string[] = [];
    const listeners: ((path: string) => void)[] = [];
    let restarts = 0;
    const fake: WatchingServer = {
      watcher: {
        add: (path) => watched.push(path),
        on: (_event, listener) => listeners.push(listener),
      },
      restart: async () => {
        restarts += 1;
      },
    };
    return { fake, watched, change: (path: string) => listeners.forEach((l) => l(path)), restarts: () => restarts };
  }

  it('watches that one file and restarts when it changes, and for no other file', () => {
    // The config is read once, as vite.config.ts loads, so without a
    // restart the page goes on showing the old value.
    const s = server();
    const plugin = dzConfigWatchPlugin('/repo/src/config/dz/sdaz.json');
    expect(plugin.apply).toBe('serve');
    plugin.configureServer(s.fake);
    expect(s.watched).toEqual(['/repo/src/config/dz/sdaz.json']);
    s.change('/repo/src/config/dz/lspc.json');
    s.change('/repo/src/App.tsx');
    expect(s.restarts()).toBe(0);
    s.change('/repo/src/config/dz/sdaz.json');
    expect(s.restarts()).toBe(1);
  });

  it('knows the file by either kind of slash, as a Windows watcher reports it', () => {
    const s = server();
    dzConfigWatchPlugin('C:/repo/src/config/dz/sdaz.json').configureServer(s.fake);
    s.change('C:\\repo\\src\\config\\dz\\sdaz.json');
    expect(s.restarts()).toBe(1);
  });
});

describe('a build for any config but LSPC’s', () => {
  /* The wind limits, the dated facts, the wording and what only LSPC has
   * are still LSPC's in the code, so a page built for another drop zone
   * states them as that drop zone's own. Until 2026-12-02 such a build
   * simply completed. */
  const refusal = (env: Record<string, string | undefined>): unknown => {
    try {
      dzBuild(env);
    } catch (e) {
      return e;
    }
    return 'built';
  };

  it('is refused, by a message that says why and how to build a preview', () => {
    for (const choice of ['sdaz', 'blank', 'src/config/dz/sdaz.json']) {
      const e = refusal({ DZ_CONFIG: choice });
      expect(e, choice).toBeInstanceOf(DzBuildRefused);
      expect((e as Error).message, choice).toBe(dzPreviewRefusal(dzConfigFile(choice)));
    }
    expect(dzPreviewRefusal('src/config/dz/sdaz.json')).toBe(
      'DZ_CONFIG names src/config/dz/sdaz.json, and only src/config/dz/lspc.json can be built yet: the wind limits, the dated facts, the wording and what only LSPC has are not yet read from a config, so a page built for another drop zone states LSPC’s limits and facts as that drop zone’s own. To build it as a preview, which says so in a line at the head of every page, set DZ_PREVIEW=1.',
    );
    expect(DZ_PREVIEW_ENV).toBe('DZ_PREVIEW');
  });

  it('builds as a preview with DZ_PREVIEW=1, and with no other value of it', () => {
    const build = dzBuild({ DZ_CONFIG: 'sdaz', DZ_PREVIEW: '1' });
    expect(build.preview).toBe(true);
    expect(build.config.site.name).toBe('Skydive Arizona');
    expect(JSON.stringify(build.config)).not.toContain('"note"');
    expect(Object.isFrozen(build.config)).toBe(true);
    for (const value of ['', '0', 'true', 'yes', ' 1', '2']) {
      expect(refusal({ DZ_CONFIG: 'sdaz', DZ_PREVIEW: value }), JSON.stringify(value)).toBeInstanceOf(DzBuildRefused);
    }
  });

  it('is not what LSPC’s is: built with nothing set, never a preview, whatever DZ_PREVIEW says', () => {
    expect(dzBuild({})).toMatchObject({ preview: false });
    expect(dzBuild({}).config.site.shortName).toBe('LSPC');
    expect(dzBuild({ DZ_CONFIG: 'lspc' }).preview).toBe(false);
    expect(dzBuild({ DZ_CONFIG: '' }).preview).toBe(false);
    expect(dzBuild({ DZ_PREVIEW: '1' }).preview).toBe(false);
    expect(dzBuild({ DZ_CONFIG: 'lspc', DZ_PREVIEW: '1' }).preview).toBe(false);
  });

  it('knows LSPC’s config by its place, however the path is spelt, and a copy elsewhere is another config', () => {
    for (const choice of [undefined, '', 'lspc', 'src/config/dz/lspc.json', './src/config/dz/lspc.json', 'src/config/dz/../dz/lspc.json', 'src\\config\\dz\\lspc.json', `${dzRepositoryRoot()}/src/config/dz/lspc.json`]) {
      expect(dzChoiceIsLspc(choice), String(choice)).toBe(true);
    }
    for (const choice of ['sdaz', 'blank', 'src/config/dz/sdaz.json', 'tests/fixtures/dz/fourth.json']) {
      expect(dzChoiceIsLspc(choice), choice).toBe(false);
    }
    // LSPC's own file, copied: the same values at another place. Refused,
    // since the rule is the place and errs toward refusing.
    const copy = file('lspc-copy.json', JSON.stringify(lspcJson));
    expect(dzChoiceIsLspc(copy)).toBe(false);
    expect(refusal({ DZ_CONFIG: copy })).toBeInstanceOf(DzBuildRefused);
    expect(dzBuild({ DZ_CONFIG: copy, DZ_PREVIEW: '1' }).preview).toBe(true);
  });

  it('reports a config at fault as that, with its path, and not as a refusal', () => {
    const bad = file('bad-zone.json', JSON.stringify({ ...blankJson, site: { ...blankJson.site, timeZone: 7 } }));
    for (const env of [{ DZ_CONFIG: bad }, { DZ_CONFIG: bad, DZ_PREVIEW: '1' }]) {
      const e = refusal(env);
      expect(e).toBeInstanceOf(DzConfigError);
      expect((e as Error).message).toContain('site.timeZone');
    }
    expect(refusal({ DZ_CONFIG: 'no-such-config' })).toBeInstanceOf(DzConfigError);
  });

  it('hands the bundler the config and the preview mark as two constants', () => {
    const defines = dzDefines(dzBuild({ DZ_CONFIG: 'blank', DZ_PREVIEW: '1' }));
    expect(Object.keys(defines)).toEqual(['__DZ_CONFIG__', '__DZ_PREVIEW__']);
    expect(JSON.parse(defines.__DZ_CONFIG__)).toMatchObject({ site: { name: 'Sample Drop Zone' } });
    expect(defines.__DZ_PREVIEW__).toBe('true');
    expect(dzDefines(dzBuild({})).__DZ_PREVIEW__).toBe('false');
  });
});
