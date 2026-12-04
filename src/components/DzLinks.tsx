import { DZ_LINKS, type DzLink } from '../config/dzLinks';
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
