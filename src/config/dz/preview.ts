/**
 * A preview build: one made for any config but LSPC's while parts of the
 * code still hold LSPC's values (the wind limits, the dated facts, the
 * wording and what only LSPC has: scope rows 3, 4, 6 and 7 of
 * docs/task-contract-dz-config.md). Such a build is refused unless
 * `DZ_PREVIEW=1` (src/config/dz/load.ts, `dzBuild`), and every page of it
 * carries the line below at its head.
 *
 * Values and wording only: no file is read here, so the site's script and
 * the build's own config file can both import it.
 */

/** The environment variable that allows a build for a config other than
 *  LSPC's. Exactly "1" allows it. */
export const DZ_PREVIEW_ENV = 'DZ_PREVIEW';

/** The drop zone the parts not yet moved were written for, as the preview
 *  line names it. Typed here because it is a fact about the code, not
 *  about the config a build was given. */
export const UNMOVED_DESCRIBES = 'the Lincoln Sport Parachute Club (LSPC)';

/**
 * The line at the head of every page of a preview build, for the drop
 * zone `name` (the config's `site.name`). "For jumping at", not "built
 * for": the page is the maintainer's, for her and her friends, not the
 * drop zone's (the maintainer, 2026-12-04). One sentence of fact: which
 * drop zone the build is for, and that parts of the page are another
 * place's. No verdict and no advice, since the reader is whoever is
 * previewing a config, and what they need to know is which lines not to
 * take as theirs.
 *
 * **The wording is provisional** (an agent's, 2026-12-02): the
 * maintainer's to change, here and nowhere else.
 */
export function previewLine(name: string): string {
  return `This is a preview of the page for jumping at ${name}: its wind limits, dated facts and wording have not all been entered yet, so parts of this page still describe another drop zone, ${UNMOVED_DESCRIBES}.`;
}
