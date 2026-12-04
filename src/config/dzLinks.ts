import { DZ } from './dz';
import type { DzConfig } from './dz/shape';

/**
 * The drop zone's own pages, drawn as "At the DZ" on `#about` and on the
 * trial layout's More page: the config's `links` (src/config/dz), and no
 * card where it has none.
 *
 * The maintainer, 2026-11-30: a list of the DZ's pages a jumper wants
 * beside the weather. Links only. What is on those pages (hours, prices, a
 * menu) is the DZ's and changes without notice, so none of it is copied
 * here: a copy would go stale and would read as the drop zone's own word
 * on a page that is not the drop zone's.
 *
 * A link goes on a config's list for what the person who gave it says it
 * is, not for what an address looks like: a sign-in page was once listed
 * as a manifest on a guess from a bare address, and came out the same day.
 * Who gave each link, when, and whether it could be opened from here is
 * beside it in the config file (`source`, `date`, `note`). No daily check
 * watches the list: social pages answer a script with a sign-in wall, so
 * it would fail on days nothing was wrong.
 */
export interface DzLink {
  /** The link's own words. */
  label: string;
  url: string;
  /** What it is, where the label does not say. */
  about?: string;
}

/** A config's links as the card draws them: the three fields above and
 *  nothing else, so the file's provenance fields never reach the page. */
export function dzLinksFrom(config: DzConfig): readonly DzLink[] {
  return (config.links ?? []).map(({ label, url, about }) => ({ label, url, ...(about !== undefined ? { about } : {}) }));
}

export const DZ_LINKS: readonly DzLink[] = dzLinksFrom(DZ);
