/**
 * Reading a drop zone's config file, and choosing the one a build is for.
 * Node only: nothing the site's script holds imports this module, and
 * neither does anything under src/domain/ (tests/dzPure.test.ts runs that).
 *
 * The choice is the environment variable `DZ_CONFIG`: the name of a file in
 * this folder without its ending ("sdaz"), or a path to a JSON file from
 * the repository's root. With none set it is LSPC's, so a build that sets
 * nothing is today's site.
 *
 * Who calls it, since the same app modules run in a browser, under Vitest,
 * under tsx (the scripts) and beside Vite's own config file:
 *
 * - **vite.config.ts**, for the built site, the dev server and `npm test`:
 *   it reads and checks the chosen file once (`dzBuild`) and hands the
 *   result to the code as two constants (`dzDefines`), so the site holds
 *   one drop zone's values and no other config's, and a file at fault
 *   stops the build with each field's path. vitest.live.config.ts does the
 *   same for the live checks.
 * - **A script run under plain Node** (tsx) that reads the drop zone's
 *   values imports src/config/dz/forNode.ts before anything else, which
 *   makes the same choice and puts the same two values where the app's
 *   modules read them.
 *
 * The app's modules read the result from src/config/dz/index.ts (`DZ`),
 * which holds a value and reads no file. Until 2026-12-02 that module read
 * the file itself when no constant had been handed to it, so every module
 * that reached it, five under src/domain/ among them, read a file from
 * disk as it loaded, by an environment variable (the review of that day).
 *
 * **Any config but LSPC's is refused unless `DZ_PREVIEW=1`** (`dzBuild`,
 * since 2026-12-02): the wind limits, the dated facts, the wording and
 * what only LSPC has are still typed into the code as LSPC's, so a page
 * built for another drop zone states them as that drop zone's own. With
 * the setting the build is a preview, and every page says so in a line
 * at its head (src/config/dz/preview.ts, `PreviewNotice`).
 */
import { DzConfigError, parseDzConfig, type DzConfig } from './shape';
import { published } from './published';
import { DZ_PREVIEW_ENV } from './preview';

/** The environment variable that names the config. */
export const DZ_CONFIG_ENV = 'DZ_CONFIG';
/** The config a build with no choice gets: LSPC's, so today's build and
 *  deploy, which set nothing, are unchanged. */
export const DEFAULT_DZ_CONFIG = 'lspc';
/** Where the named configs live, from the repository's root. */
export const DZ_CONFIG_DIR = 'src/config/dz';

/** The file a choice names, from the repository's root: a bare name is a
 *  file in this folder, anything with a slash or a ".json" ending (in
 *  either letter case, as a Windows file manager may show it) is taken as
 *  the path it is. An empty choice is no choice. */
export function dzConfigFile(choice?: string): string {
  const name = choice === undefined || choice.trim() === '' ? DEFAULT_DZ_CONFIG : choice.trim();
  return /[\\/]|\.json$/i.test(name) ? name : `${DZ_CONFIG_DIR}/${name}.json`;
}

/** As much of Node as reading a file needs. Typed here because the app's
 *  type-check has no Node types, and reached through `globalThis` because
 *  in a browser there is none. `getBuiltinModule` (Node 20.16 and 22.3)
 *  gives a built-in module without an import statement, which the browser
 *  bundle would have to resolve. */
interface NodeFs {
  readFileSync(path: string): Uint8Array;
  existsSync(path: string): boolean;
}
interface NodeUrl {
  fileURLToPath(url: string): string;
}
interface NodeProcess {
  env: Record<string, string | undefined>;
  cwd(): string;
  getBuiltinModule?(id: string): unknown;
}
const nodeProcess = (globalThis as { process?: NodeProcess }).process;

const isAbsolute = (path: string): boolean => /^([A-Za-z]:)?[\\/]/.test(path);

/**
 * The repository's root: three folders up from this file, which is where
 * `DZ_CONFIG_DIR` and a path in `DZ_CONFIG` are counted from. Worked from
 * where this module is and not from the working folder: a test runner
 * started by an editor, or `vitest --root <repo>` run from elsewhere, has
 * another working folder, and the default config was then looked for
 * under it and reported as unreadable (the review of 2026-12-02).
 *
 * Falls back to the working folder where this module is not at its place
 * in the tree (bundled into one file somewhere else), which is known by
 * the configs' folder not being where it would then be.
 */
export function dzRepositoryRoot(): string {
  const fs = nodeProcess?.getBuiltinModule?.('node:fs') as NodeFs | undefined;
  const url = nodeProcess?.getBuiltinModule?.('node:url') as NodeUrl | undefined;
  const cwd = nodeProcess?.cwd() ?? '.';
  if (fs === undefined || url === undefined) return cwd;
  let fromHere: string;
  try {
    fromHere = url.fileURLToPath(new URL('../../../', import.meta.url).href).replace(/[\\/]$/, '');
  } catch {
    // Not a file's address (a bundle served over http): no tree to count from.
    return cwd;
  }
  return fs.existsSync(`${fromHere}/${DZ_CONFIG_DIR}`) ? fromHere : cwd;
}

/** A choice's file as a full path: an absolute path as it is, anything
 *  else from `root`, the repository's root unless one is given. */
export function dzConfigPath(choice?: string, root: string = dzRepositoryRoot()): string {
  const file = dzConfigFile(choice);
  return isAbsolute(file) ? file : `${root}/${file}`;
}

/** Whether a file's first bytes are UTF-16's: its byte-order mark either
 *  way round, or a zero in the first two bytes, which UTF-8 JSON never
 *  has (it opens with a brace or white space) and UTF-16 always does. */
function looksUtf16(bytes: Uint8Array): boolean {
  if (bytes.length < 2) return false;
  const [a, b] = bytes;
  return (a === 0xff && b === 0xfe) || (a === 0xfe && b === 0xff) || a === 0 || b === 0;
}

/** What is wrong with text that is not JSON, without quoting the text.
 *  The parser's own message opens with an excerpt of the file ("Unexpected
 *  token 'm', "made-up-se"..."), and a build's log is no place for the
 *  opening of whatever file the variable happened to name. Its line and
 *  column, and what it expected there, say where to look and hold nothing
 *  of the file. */
function jsonFault(e: unknown): string {
  const message = e instanceof Error ? e.message : '';
  const at = /\(line (\d+) column (\d+)\)/.exec(message);
  const expected = /^Expected ([^"]+?) in JSON at position/.exec(message);
  const ends = /^Unexpected end of JSON input/.test(message);
  return `is not JSON${at ? ` at line ${at[1]}, column ${at[2]}` : ''}${expected ? `: the parser expected ${expected[1]} there` : ends ? ': it ends before it is complete' : ''}`;
}

/** The latest day it is anywhere on Earth: fourteen hours ahead of UTC,
 *  the furthest zone. A date in a config after it has not come for anyone,
 *  so nothing was said or read on it; a date written late in the evening
 *  in any zone is at or before it. */
function latestDayAnywhere(): string {
  return new Date(Date.now() + 14 * 3_600_000).toISOString().slice(0, 10);
}

/**
 * Reads and checks a config file under Node. `choice` is as `DZ_CONFIG`
 * takes it and defaults to the environment's; `root` is the repository's
 * root and defaults to where this module's own place in the tree puts it.
 *
 * Throws a DzConfigError that names the file and, for each field at fault,
 * its path: a file that is missing, is not UTF-8, is not JSON, or fails
 * the check. A byte-order mark at the head of a UTF-8 file is taken off
 * and not a fault: Windows editors write one, and it cannot be seen.
 */
export function readDzConfigFile(choice: string | undefined = nodeProcess?.env[DZ_CONFIG_ENV], root?: string): DzConfig {
  const file = dzConfigFile(choice);
  const fs = nodeProcess?.getBuiltinModule?.('node:fs') as NodeFs | undefined;
  if (nodeProcess === undefined || fs === undefined) {
    throw new DzConfigError('', 'cannot be read here: reading a config file needs Node (20.16, or 22.3 or later); a built site holds its config already', file);
  }
  let bytes: Uint8Array;
  try {
    bytes = fs.readFileSync(dzConfigPath(choice, root));
  } catch (e) {
    throw new DzConfigError('', `cannot be read (${e instanceof Error ? e.message : String(e)}). ${DZ_CONFIG_ENV} names a file in ${DZ_CONFIG_DIR}/ without its ending, or a path from the repository's root`, file);
  }
  if (looksUtf16(bytes)) {
    throw new DzConfigError('', 'is saved as UTF-16, and a config is read as UTF-8: save it again as UTF-8 (in Windows PowerShell 5, `>` and Out-File write UTF-16 unless told `-Encoding utf8`)', file);
  }
  // The decoder takes a UTF-8 byte-order mark off; the check below is for
  // a runtime whose decoder leaves it.
  const decoded = new TextDecoder('utf-8').decode(bytes);
  const textOfFile = decoded.charCodeAt(0) === 0xfeff ? decoded.slice(1) : decoded;
  let raw: unknown;
  try {
    raw = JSON.parse(textOfFile);
  } catch (e) {
    throw new DzConfigError('', jsonFault(e), file);
  }
  return parseDzConfig(raw, file, { today: latestDayAnywhere() });
}

/** The chosen config as the site is handed it: read, checked, its notes
 *  taken out, frozen. What vite.config.ts gives the bundle. */
export function dzConfigForBundle(choice?: string, root?: string): DzConfig {
  return published(readDzConfigFile(choice, root));
}

/** How a path compares with another spelling of itself: one kind of
 *  slash, no "." step, each ".." taken with the step before it. */
function plainPath(path: string): string {
  const steps: string[] = [];
  for (const step of path.replace(/\\/g, '/').split('/')) {
    if (step === '.' || (step === '' && steps.length > 0)) continue;
    if (step === '..' && steps.length > 1) steps.pop();
    else steps.push(step);
  }
  return steps.join('/');
}

/**
 * Whether a choice is the one config the rest of the code was written
 * for: the file src/config/dz/lspc.json, by its place and not by what it
 * holds. A copy of it somewhere else is another config as far as this
 * goes, which errs toward the refusal below.
 */
export function dzChoiceIsLspc(choice?: string, root: string = dzRepositoryRoot()): boolean {
  return plainPath(dzConfigPath(choice, root)) === plainPath(dzConfigPath(DEFAULT_DZ_CONFIG, root));
}

/** Why a build for `file` is refused, and how to make it as a preview:
 *  the one message, so a test can hold the words a person sees. */
export function dzPreviewRefusal(file: string): string {
  return (
    `${DZ_CONFIG_ENV} names ${file}, and only ${DZ_CONFIG_DIR}/${DEFAULT_DZ_CONFIG}.json can be built yet: ` +
    'the wind limits, the dated facts, the wording and what only LSPC has are not yet read from a config, ' +
    'so a page built for another drop zone states LSPC’s limits and facts as that drop zone’s own. ' +
    `To build it as a preview, which says so in a line at the head of every page, set ${DZ_PREVIEW_ENV}=1.`
  );
}

/** A build refused because its config is not LSPC's and no preview was
 *  asked for. Its own class so a caller can tell it from a config at
 *  fault, which is a DzConfigError. */
export class DzBuildRefused extends Error {
  constructor(file: string) {
    super(dzPreviewRefusal(file));
    this.name = 'DzBuildRefused';
  }
}

/** What a build is made from: the chosen config as the site is handed it,
 *  and whether the build is a preview. */
export interface DzBuild {
  config: DzConfig;
  /** True for any config but LSPC's: parts of every page still describe
   *  LSPC, and each page says so. */
  preview: boolean;
}

/**
 * The environment's choice, read and checked, for a build, a test run or a
 * script: `env.DZ_CONFIG` names the file and `env.DZ_PREVIEW` allows one
 * that is not LSPC's. The file is read and checked first, so a config at
 * fault is reported as that (a DzConfigError with each field's path) and
 * not as a refusal; then any config but LSPC's is refused (DzBuildRefused)
 * unless the preview setting is exactly "1". The setting changes nothing
 * for LSPC's config, which is never a preview.
 */
export function dzBuild(env: Record<string, string | undefined> = nodeProcess?.env ?? {}, root?: string): DzBuild {
  // An environment that names no config is no choice (the default), and
  // is passed on as one: left undefined, the reader below would fall back
  // to the process's own environment, and a caller that handed in another
  // would get the config of the shell it ran in.
  const choice = env[DZ_CONFIG_ENV] ?? '';
  const config = dzConfigForBundle(choice, root);
  const preview = !dzChoiceIsLspc(choice, root);
  if (preview && env[DZ_PREVIEW_ENV] !== '1') throw new DzBuildRefused(dzConfigFile(choice));
  return { config, preview };
}

/** The two constants a bundler hands the code for a build (Vite's
 *  `define`): the config and whether the build is a preview, each as the
 *  source text of its value. */
export function dzDefines(build: DzBuild): { __DZ_CONFIG__: string; __DZ_PREVIEW__: string } {
  return { __DZ_CONFIG__: JSON.stringify(build.config), __DZ_PREVIEW__: JSON.stringify(build.preview) };
}
