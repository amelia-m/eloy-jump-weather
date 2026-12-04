import { SITE_URL } from '../config/site';
import { SHARE_PAGE } from './sitePages';

/**
 * The foot of a page that renders in place of the dashboard: the way back,
 * and the Share page (the maintainer, 2026-11-30: a QR code of the site
 * that anyone can open from any page). These pages do not carry the
 * dashboard's footer with its list of pages, so without this the code
 * would be two taps away from them. One component, so a page added later
 * gets both links by using it. The Share page itself passes `share={false}`:
 * a link to the page one is on goes nowhere. No Share link either where the
 * config gives the site no address, as on the list of pages.
 */
export function PageFoot({ share = true }: { share?: boolean }): JSX.Element {
  return (
    <footer className="app-foot">
      <a href="#">← Back to the dashboard</a>
      {share && SITE_URL !== undefined && (
        <>
          {' · '}
          <a href={SHARE_PAGE.href}>{SHARE_PAGE.label}</a>
        </>
      )}
    </footer>
  );
}
