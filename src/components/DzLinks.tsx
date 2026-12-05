import { DZ_DASHBOARD_LINKS, DZ_LINKS, DZ_NEARBY, type DzLink, type NearbyPlace } from '../config/dzLinks';
import { Panel } from './common/Panel';

/**
 * "At the DZ": pages of the drop zone and of the businesses at it, as
 * links (src/config/dzLinks.ts; Eloy's list gained AXIS Flight School and
 * the SkyVenture tunnel on 2026-12-04, at the maintainer's word).
 * Nothing when the list is empty, so a drop zone that lists none shows no
 * empty card. The line under the list says whose pages they are: this site
 * is not the club's, and a list of the club's pages on it should not read
 * as if it were.
 */
export function DzLinks({ links = DZ_LINKS }: { links?: readonly DzLink[] }): JSX.Element | null {
  if (links.length === 0) return null;
  return (
    <Panel title="At the DZ" subtitle="pages at the drop zone">
      <ul className="about-pages">
        {links.map((link) => (
          <li key={link.url}>
            <a href={link.url} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
            {link.about && <span className="muted small">: {link.about}</span>}
          </li>
        ))}
      </ul>
      <p className="muted small">
        These pages belong to the drop zone or to businesses at it, not to this site. Prices, hours and
        rules are on them, not copied here.
      </p>
    </Panel>
  );
}

/**
 * "Near the DZ": places in town a visiting jumper looks for (the
 * maintainer, 2026-12-04: the nearest grocery store and pharmacy), apart
 * from "At the DZ" so that card's line on whose pages it holds stays true.
 * Each with its straight-line distance and direction from the drop zone,
 * worked from the two points (src/config/dzLinks.ts); the card says it is
 * not a drive. Nothing when the config lists none.
 */
export function NearbyPlaces({ places = DZ_NEARBY }: { places?: readonly NearbyPlace[] }): JSX.Element | null {
  if (places.length === 0) return null;
  return (
    <Panel title="Near the DZ" subtitle="by road from the drop zone">
      <ul className="about-pages">
        {places.map((place) => (
          <li key={place.url}>
            <a href={place.url} target="_blank" rel="noopener noreferrer">
              {place.label}
            </a>
            <span className="muted small">
              {place.about ? `: ${place.about}, ` : ': '}
              {place.roadMi !== undefined
                ? `${place.roadMi.toFixed(1)} mi by road (${place.distanceMi.toFixed(1)} mi ${place.direction} in a straight line)`
                : `${place.distanceMi.toFixed(1)} mi ${place.direction} in a straight line`}{' '}
              (
              <a href={place.directionsUrl} target="_blank" rel="noopener noreferrer">
                directions
              </a>
              )
            </span>
          </li>
        ))}
      </ul>
      <p className="muted small">
        Road distances are the OSRM router&rsquo;s on OpenStreetMap&rsquo;s roads (map data &copy;{' '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
          OpenStreetMap contributors
        </a>
        ), worked out once, from the road nearest the drop zone&rsquo;s reference point; straight lines are from the point itself.
        Each directions link opens Google Maps to the place&rsquo;s point, from wherever you are. Hours and what each place offers are on its own page; check before you drive.
      </p>
    </Panel>
  );
}

/**
 * The drop zone's links a jumper opens in a hurry, under the dashboard's
 * header on every tab (the maintainer, 2026-12-05: "manifest should be
 * readily available on main page"). Only those the config marks
 * `show: "dashboard"`; every link is still listed on About. The drop
 * zone's own page, opened in a new tab: nothing of it is copied here, so a
 * link is all it says.
 */
export function DzDashboardLinks({ links = DZ_DASHBOARD_LINKS }: { links?: readonly DzLink[] }): JSX.Element | null {
  if (links.length === 0) return null;
  return (
    <p className="dz-quick-links">
      {links.map((link) => (
        <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer" className="dz-quick-link">
          {link.label}
          <span aria-hidden="true"> ↗</span>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
    </p>
  );
}
