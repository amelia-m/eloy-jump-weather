/**
 * Run under plain Node by tests/dzPure.test.ts (with tsx, as a script is),
 * never by Vitest: it imports each module named on its command line the
 * way a script would, with no bundler to hand the code a config, and
 * prints as JSON what each did and whether anything asked Node for its
 * file system on the way.
 *
 *   node --import tsx tests/support/domainUnderNode.ts <mode> <root> <file>...
 *
 * `mode` is "bare" (nothing handed to the code) or "handed" (a config put
 * where src/config/dz/index.ts reads it, from the DZ_TEST_CONFIG variable,
 * by this file and not by the loader).
 */
interface Proc {
  argv: string[];
  env: Record<string, string | undefined>;
  getBuiltinModule(id: string): unknown;
  stdout: { write(text: string): void };
}
const proc = (globalThis as unknown as { process: Proc }).process;
const [, , mode, root, ...files] = proc.argv;

// The app's one way to a file is `process.getBuiltinModule('node:fs')`
// (src/config/dz/load.ts): its type-check has no Node types to import.
// Every request is recorded, so a module that reached the loader as it
// loaded shows here whether or not the read succeeded.
const asked: string[] = [];
const real = proc.getBuiltinModule.bind(proc);
proc.getBuiltinModule = (id: string): unknown => {
  asked.push(id);
  return real(id);
};

if (mode === 'handed') {
  (globalThis as Record<string, unknown>)['__DZ_' + 'CONFIG__'] = JSON.parse(proc.env.DZ_TEST_CONFIG ?? 'null');
}

const results: { file: string; loaded: boolean; message?: string }[] = [];
for (const file of files) {
  try {
    await import(`${root}/${file}`);
    results.push({ file, loaded: true });
  } catch (e) {
    results.push({ file, loaded: false, message: e instanceof Error ? e.message : String(e) });
  }
}
proc.stdout.write(JSON.stringify({ asked, results }));
