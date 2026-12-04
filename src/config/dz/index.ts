/**
 * The drop zone this build is for: one config, chosen and checked before
 * this module loads, and held here as a value.
 *
 * This module reads no file and no environment variable. Whoever starts
 * the code hands it the config as a constant: vite.config.ts for the built
 * site, the dev server and `npm test` (Vite's `define`), and
 * src/config/dz/forNode.ts for a script run under plain Node, which such
 * a script imports before anything else. How the config is chosen, read
 * and checked is src/config/dz/load.ts, which nothing here imports: the
 * site's script holds none of it, and a module under src/domain/ that
 * reads `SITE` or a limit reaches a value and not a file (the review of
 * 2026-12-02 found five that read a file as they loaded).
 *
 * `DZ` is the file without its notes, frozen (`published`), so no reader
 * of it can change it for the next.
 *
 * Read so far (docs/task-contract-dz-config.md, phase 2): the place, the
 * stations and the two addresses by src/config/site.ts, the links by
 * src/config/dzLinks.ts, and the page counter's endpoint by
 * src/config/pageCount.ts, since 2026-12-02. Every other constant under
 * src/config/ still holds LSPC's values, and tests/dzConfigLspc.test.ts
 * holds the config equal to each until it is moved; a build for any other
 * config is a preview and says so on every page (`DZ_PREVIEW`).
 */
import type { DzConfig } from './shape';
import { deepFreeze } from './published';

// Both set by whoever starts the code (above); neither by this module.
declare const __DZ_CONFIG__: DzConfig | undefined;
declare const __DZ_PREVIEW__: boolean | undefined;

if (typeof __DZ_CONFIG__ === 'undefined') {
  // Said here and not papered over with a default: a default would be one
  // drop zone's values handed to code that was started for another.
  throw new Error(
    'No drop zone config was handed to this code. A build, the dev server and the tests get it from vite.config.ts; a script run under plain Node imports src/config/dz/forNode.ts before anything else.',
  );
}

/** The drop zone this build is for, with the file's notes taken out and
 *  frozen (`published`). */
export const DZ: DzConfig = deepFreeze(__DZ_CONFIG__);

/** Whether this build is a preview: made for a config other than LSPC's,
 *  while parts of every page still describe LSPC (src/config/dz/preview.ts
 *  has the line each page then carries). */
export const DZ_PREVIEW: boolean = typeof __DZ_PREVIEW__ !== 'undefined' && __DZ_PREVIEW__ === true;
