import { beforeAll, describe, expect, it } from 'vitest';
import { dzRepositoryRoot } from '../src/config/dz/load';
import lspcJson from '../src/config/dz/lspc.json';

/* src/domain/ is pure: no I/O. Since the first move behind the drop
 * zone's config (2026-12-02) five of its modules reached, through
 * src/config/site.ts, a module that read the chosen config from disk as it
 * loaded, by an environment variable. Under Vitest nothing showed it: the
 * bundler hands the code its config as a constant there, and the read
 * only ran under plain Node, where the scripts run.
 *
 * So this runs the modules where the fault was: each file under
 * src/domain/ is imported by a child process under plain Node
 * (tests/support/domainUnderNode.ts), with `DZ_CONFIG` naming a file that
 * does not exist, and the child records every request for Node's file
 * system. None may be made. A module that needs the drop zone's values
 * (the limits and their wording are config) fails there with the message
 * that no config was handed to it, and loads once one is; the list of
 * those is held, so a new domain module that comes to depend on the
 * drop zone's config is a decision somebody makes here. */

interface Report {
  asked: string[];
  results: { file: string; loaded: boolean; message?: string }[];
}

interface Fs {
  readdirSync(path: string): string[];
}
interface ChildProcess {
  execFileSync(file: string, args: string[], opts: { cwd: string; env: Record<string, string | undefined>; encoding: 'utf8'; maxBuffer: number }): string;
}
interface Proc {
  execPath: string;
  env: Record<string, string | undefined>;
}

/** The domain modules that read the drop zone's values as they load, each
 *  through src/config/thresholds.ts or src/config/site.ts, which hold
 *  values and read no file. */
const NEEDS_THE_CONFIG = ['src/domain/advisories.ts'];

describe('the modules under src/domain/, imported under plain Node', () => {
  let files: string[];
  let bare: Report;
  let handed: Report;

  beforeAll(async () => {
    const fs = (await import(/* @vite-ignore */ 'node:' + 'fs')) as unknown as Fs;
    const child = (await import(/* @vite-ignore */ 'node:' + 'child_process')) as unknown as ChildProcess;
    const proc = (globalThis as unknown as { process: Proc }).process;
    const root = dzRepositoryRoot();
    files = fs
      .readdirSync(`${root}/src/domain`)
      .filter((f) => f.endsWith('.ts'))
      .sort()
      .map((f) => `src/domain/${f}`);
    const run = (mode: 'bare' | 'handed'): Report => {
      // A variable that would send the loader to a file that is not there,
      // and no preview setting: if any module consulted either, it shows.
      const env = { ...proc.env, DZ_CONFIG: 'tests/fixtures/dz/there-is-no-such-file.json', DZ_PREVIEW: undefined, DZ_TEST_CONFIG: JSON.stringify(lspcJson), VITEST: undefined };
      const out = child.execFileSync(proc.execPath, ['--import', 'tsx', 'tests/support/domainUnderNode.ts', mode, root, ...files], { cwd: root, env, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
      return JSON.parse(out) as Report;
    };
    bare = run('bare');
    handed = run('handed');
  }, 120_000);

  it('are all there to be imported', () => {
    expect(files.length).toBeGreaterThan(50);
    expect(files).toContain('src/domain/advisories.ts');
    expect(bare.results.map((r) => r.file)).toEqual(files);
  });

  it('never ask Node for its file system as they load, with or without a config handed to them', () => {
    expect(bare.asked).toEqual([]);
    expect(handed.asked).toEqual([]);
  });

  it('load with nothing handed to them, but for the ones that read the drop zone’s limits, which say what is missing', () => {
    const failed = bare.results.filter((r) => !r.loaded);
    expect(failed.map((r) => r.file)).toEqual(NEEDS_THE_CONFIG);
    for (const r of failed) {
      expect(r.message, r.file).toContain('No drop zone config was handed to this code');
      // And not the loader's message about a file it could not read.
      expect(r.message, r.file).not.toContain('there-is-no-such-file');
      expect(r.message, r.file).not.toContain('cannot be read');
    }
  });

  it('all load once a config is handed to the code, without reading one', () => {
    expect(handed.results.filter((r) => !r.loaded)).toEqual([]);
  });
});
