import { describe, it } from 'vitest';
import { DZ_PREVIEW } from '../../src/config/dz';

/**
 * LSPC's own values, for the tests that need to name them, and the mark
 * for a test that holds LSPC's values on the build itself.
 *
 * Two kinds of test name LSPC:
 *
 * - A test of a function that takes a drop zone's value as an argument
 *   (a time zone, the first TAF station) passes LSPC's from here. Such a
 *   test is about the function, and reads the same whichever config the
 *   run was started for.
 * - A test of what LSPC's build prints or holds (a card's words with KPMV
 *   in them, a value of `SITE`) is true of that build alone. It is written
 *   with `describeLspc` or `itLspc`, which run it under LSPC's config and
 *   skip it, by name, under any other (`DZ_CONFIG=sdaz DZ_PREVIEW=1 npm
 *   test`), so a run for another config reports it as skipped and not as a
 *   failure, and everything left is about that config.
 */

/** The IANA zone LSPC's archived records and fixtures are read in. */
export const LSPC_ZONE = 'America/Chicago';

/** The first station of LSPC's TAF chain: Offutt, which the relay serves. */
export const LSPC_FIRST_TAF = 'KOFF';

/** Whether this run is for LSPC's own config: the one build that is not a
 *  preview. */
export const IS_LSPC_BUILD = !DZ_PREVIEW;

/** What a skipped test's title says about why. */
const ONLY = '[LSPC’s own values: runs under LSPC’s config only]';

/** `describe`, for a block that holds what LSPC's build prints or holds. */
export const describeLspc = (title: string, body: () => void): void => {
  describe.skipIf(!IS_LSPC_BUILD)(`${title} ${ONLY}`, body);
};

/** `it`, for one such test in a block that otherwise runs anywhere. */
export const itLspc = (title: string, body: () => void | Promise<void>, timeout?: number): void => {
  it.skipIf(!IS_LSPC_BUILD)(`${title} ${ONLY}`, body, timeout);
};
