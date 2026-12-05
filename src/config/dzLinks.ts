import { DZ } from './dz';
import type { DzConfig } from './dz/shape';
import { haversineMiles, initialBearingDeg } from '../domain/geo';
import { compass } from '../domain/units';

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
  /** Shown under the dashboard's header too (`show: "dashboard"`). */
  onDashboard?: true;
}

/** A config's links as the card draws them: the fields above and
 *  nothing else, so the file's provenance fields never reach the page. */
export function dzLinksFrom(config: DzConfig): readonly DzLink[] {
  return (config.links ?? []).map(({ label, url, about, show }) => ({
    label,
    url,
    ...(about !== undefined ? { about } : {}),
    ...(show === 'dashboard' ? { onDashboard: true as const } : {}),
  }));
}

export const DZ_LINKS: readonly DzLink[] = dzLinksFrom(DZ);

/** The links the config asks to have under the dashboard's header as well
 *  (the maintainer, 2026-12-05, for Eloy: "manifest should be readily
 *  available on main page", the rest staying on About). */
export const DZ_DASHBOARD_LINKS: readonly DzLink[] = DZ_LINKS.filter((l) => l.onDashboard);

/** A place in town, drawn as "Near the DZ": the link, what it is, and how
 *  far it lies from the drop zone's reference point in a straight line,
 *  worked from the two points rather than written down (the maintainer,
 *  2026-12-04: the nearest grocery store and pharmacy). A straight line,
 *  not a drive: the card says so. */
export interface NearbyPlace extends DzLink {
  distanceMi: number;
  /** 16-point compass direction from the drop zone. */
  direction: string;
  /** The drive, where a router has worked it out (the maintainer,
   *  2026-12-04, asked for a driving distance over the straight line). */
  roadMi?: number;
  /** Directions to the place's point in Google Maps, from wherever the
   *  reader is: the maintainer, 2026-12-04, asked for a directions link.
   *  Google's documented cross-platform address (`/maps/dir/?api=1`) opens
   *  the Maps app on a phone; the point, not the name, so it lands where
   *  the config's point is. */
  directionsUrl: string;
}

/** Google Maps directions to a point, from the reader's own location. */
export const directionsTo = (lat: number, lon: number): string =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat}%2C${lon}&travelmode=driving`;

export function nearbyFrom(config: DzConfig): readonly NearbyPlace[] {
  const { lat, lon } = config.site.referencePoint;
  return (config.nearby ?? []).map((p) => ({
    label: p.label,
    url: p.url,
    ...(p.about !== undefined ? { about: p.about } : {}),
    distanceMi: haversineMiles(lat, lon, p.lat, p.lon),
    direction: compass(initialBearingDeg(lat, lon, p.lat, p.lon)),
    ...(p.road !== undefined ? { roadMi: p.road.mi } : {}),
    directionsUrl: directionsTo(p.lat, p.lon),
  }));
}

export const DZ_NEARBY: readonly NearbyPlace[] = nearbyFrom(DZ);
