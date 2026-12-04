import { describe, expect, it } from 'vitest';
import { dzRepositoryRoot } from '../src/config/dz/load';

/* scripts/surfaceWindArchive.ts run as the archive workflow runs it, on
 * files in a temporary folder: the one test of the script itself, beside
 * the pure run's tests in tests/surfaceWindSources.test.ts (the bug review,
 * 2026-12-04, found only the filter tested). The typecheck has no Node
 * types for the tests, so Node's modules are reached by name, as
 * tests/dzPure.test.ts does. */

interface Fs {
  mkdtempSync(prefix: string): string;
  writeFileSync(path: string, data: Uint8Array | string): void;
  readFileSync(path: string): Uint8Array;
  rmSync(path: string, opts: { recursive: boolean; force: boolean }): void;
}
interface Zlib {
  gzipSync(data: string): Uint8Array;
  gunzipSync(data: Uint8Array): { toString(enc: string): string };
}
interface ChildProcess {
  execFileSync(file: string, args: string[], opts: { cwd: string; env: Record<string, string | undefined>; encoding: 'utf8' }): string;
}

describe('the surface-wind archive script, run on files', () => {
  it('takes another drop zone’s samples out of the month’s file and adds its own new ones, with --this-dz in the middle of the fresh files', async () => {
    const fs = (await import(/* @vite-ignore */ 'node:' + 'fs')) as unknown as Fs;
    const zlib = (await import(/* @vite-ignore */ 'node:' + 'zlib')) as unknown as Zlib;
    const child = (await import(/* @vite-ignore */ 'node:' + 'child_process')) as unknown as ChildProcess;
    const proc = (globalThis as unknown as { process: { execPath: string; env: Record<string, string | undefined> } }).process;
    const root = dzRepositoryRoot();
    const sdaz = (await import('../src/config/dz/sdaz.json')).default;
    const { lat, lon } = sdaz.site.referencePoint;
    const line = (at: string, dz: string) => `@@parity ${JSON.stringify({ kind: 'surfacewind', v: 3, at, dz })}`;
    // Skydive Arizona's own point, and a made-up point far away.
    const here = `${lat},${lon}`;
    const far = '40.1,-96.2';

    const dir = fs.mkdtempSync(`${root}/_scratch-archive-test-`);
    try {
      const out = `${dir}/surfacewind-2026-12.jsonl.gz`;
      fs.writeFileSync(out, zlib.gzipSync([line('2026-12-01T01:00:00Z', far), line('2026-12-02T01:00:00Z', here)].join('\n') + '\n'));
      fs.writeFileSync(`${dir}/a.jsonl`, [line('2026-12-03T01:00:00Z', here), line('2026-12-03T02:00:00Z', far)].join('\n'));
      fs.writeFileSync(`${dir}/b.jsonl`, line('2026-12-03T03:00:00Z', here));
      const env = { ...proc.env, DZ_CONFIG: 'sdaz', DZ_PREVIEW: '1', VITEST: undefined };
      const said = child.execFileSync(
        proc.execPath,
        ['--import', 'tsx', 'scripts/surfaceWindArchive.ts', '--fresh', `${dir}/a.jsonl`, '--this-dz', `${dir}/b.jsonl`, '--out', out, '--archives', out],
        { cwd: root, env, encoding: 'utf8' },
      );
      expect(said).toContain('2 records added');
      expect(said).toContain('1 from another drop zone taken out');
      const kept = zlib.gunzipSync(fs.readFileSync(out)).toString('utf8').trim().split('\n');
      expect(kept).toEqual([line('2026-12-02T01:00:00Z', here), line('2026-12-03T01:00:00Z', here), line('2026-12-03T03:00:00Z', here)]);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 60_000);
});
