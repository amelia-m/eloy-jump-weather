/**
 * For a script run under plain Node (tsx): chooses the drop zone's config
 * from the environment, reads and checks it, and puts it where the app's
 * modules read it (src/config/dz/index.ts). Imported for its effect, as
 * the first import of any script that reads the drop zone's values:
 *
 *   import '../src/config/dz/forNode';
 *
 * A module's imports run in the order written, so this one has run before
 * the next is loaded. Where a bundler already handed the code its
 * constants (a test that imports a script's helper) it does nothing.
 *
 * It chooses afresh every time it runs under plain Node, and does not keep
 * what an earlier run left: Vite loads its config file again in the same
 * process when the dev server restarts on a config edit, and a test
 * builds the site for one config after another, and each must get the
 * config the environment names at that moment. A first version left an
 * earlier run's value in place, and the second build in a process was
 * made from the first one's config.
 *
 * The same choice and the same refusal as a build's (`dzBuild`): with
 * `DZ_CONFIG` naming any config but LSPC's a script stops unless
 * `DZ_PREVIEW=1`, so a variable left in a shell cannot quietly point the
 * weekly data refresh at another station.
 */
import type { DzConfig } from './shape';
import { dzBuild, type DzBuild } from './load';

declare const __DZ_CONFIG__: DzConfig | undefined;

// Named in two pieces so a bundler's `define` cannot rewrite the property
// into the constant it stands for.
const globals = globalThis as Record<string, unknown>;
const CONFIG_KEY = '__DZ_' + 'CONFIG__';
const PREVIEW_KEY = '__DZ_' + 'PREVIEW__';

// A constant from a bundler is a value of its own, written into this
// module; anything else the name resolves to is the global this module set
// on an earlier run, or nothing. Only the first is left alone.
const handedByBundler = typeof __DZ_CONFIG__ !== 'undefined' && __DZ_CONFIG__ !== globals[CONFIG_KEY];

/** The build this run chose from the environment, for a caller that
 *  needs more than the app's modules read (vite.config.ts hands it to the
 *  bundler): the one choice, so the constants the bundle gets and the
 *  values the config file itself reads cannot be two configs. Undefined
 *  where a bundler had already handed this code its constants. */
export const BUILD_FROM_ENVIRONMENT: DzBuild | undefined = handedByBundler ? undefined : dzBuild();

if (BUILD_FROM_ENVIRONMENT !== undefined) {
  globals[CONFIG_KEY] = BUILD_FROM_ENVIRONMENT.config;
  globals[PREVIEW_KEY] = BUILD_FROM_ENVIRONMENT.preview;
}
