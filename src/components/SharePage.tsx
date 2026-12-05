import { PAGE_COUNT_HOST } from '../config/pageCount';
import { SITE_URL } from '../config/site';
import { QR_QUIET_ZONE_MODULES, SHARE_CODE_IS_OURS, SHARE_QR_REF, SHARE_QR_ROWS } from '../config/share';
import { qrPathData, qrSide } from '../domain/qrPath';
import { Panel } from './common/Panel';
import { PageFoot } from './PageFoot';

/**
 * Share this site (`#share`, since 2026-11-30): the site's address as a QR
 * code, for the maintainer to hold up at the drop zone, with the address
 * printed under it for anyone who would sooner type it. A page and not a
 * pop-up, so it has an address of its own to open and is counted like any
 * other page.
 *
 * The code is drawn from rows made beforehand (the config's `page.qrRows`,
 * scripts/shareQr.ts): no QR library ships with the site and no service is
 * asked for a picture. It always opens the deployed site, whatever host
 * this build is served from: a code that led to a preview or to localhost
 * would be no use to the person scanning it.
 *
 * Three cases, so no page draws a code or prints an address that is not
 * its own (`codeIsOurs` is a parameter so a test can draw each): the
 * config gives no address, and the page says so; it gives one but no
 * rows (`page.qrRows`), and the page prints the address and says no code
 * has been made for it; or it gives both, and the page draws them.
 *
 * The page says nothing about the weather, and so carries no flag, source
 * line or credit.
 */
export function SharePage({ codeIsOurs = SHARE_CODE_IS_OURS }: { codeIsOurs?: boolean }): JSX.Element {
  // An instance whose config gives no address has nothing true to print
  // or encode: the committed code opens the site it was made for, and on
  // another drop zone's page it would send that drop zone's jumpers to
  // this one's limits. So the page says the address is not set and draws
  // no code.
  if (SITE_URL === undefined) {
    return (
      <div className="app">
        <header className="app-head">
          <div>
            <h1>Share this site</h1>
            <p className="app-sub">
              <a href="#">back to the dashboard</a>
            </p>
          </div>
        </header>
        {/* The title promises nothing the card does not hold: under
            "Scan to open the dashboard" this line read as a code gone
            missing (the review of 2026-12-02). */}
        <Panel title="No address to share">
          <p className="muted">This site&rsquo;s address is not set, so there is no code or link to share.</p>
        </Panel>
        <PageFoot share={false} />
      </div>
    );
  }
  const address = new URL(SITE_URL);
  // In two pieces that each stay whole (`.share-url span`), so a page too
  // narrow for the address breaks it after the host. Left to itself the
  // browser broke it at the hyphen of the path (320 px, 2026-11-30), which
  // reads as a hyphen the address does not have. The second piece is all
  // of the rest, a query or a fragment included: the address printed is
  // the address the link opens.
  const printed = (
    <p className="share-url">
      <a href={SITE_URL}>
        <span>{address.origin}/</span>
        <span>{`${address.pathname.slice(1)}${address.search}${address.hash}`}</span>
      </a>
    </p>
  );
  // An address the committed rows are not the code of: they open the site
  // they were made for, so they are not drawn here. The address is this
  // site's own and is still printed.
  if (!codeIsOurs || SHARE_QR_ROWS === undefined) {
    return (
      <div className="app">
        <header className="app-head">
          <div>
            <h1>Share this site</h1>
            <p className="app-sub">
              The address to type · <a href="#">back to the dashboard</a>
            </p>
          </div>
        </header>
        <Panel title={'The dashboard’s address'}>
          <div className="share">
            {printed}
            <p className="muted small">No QR code has been made for this address, so there is none to scan here.</p>
          </div>
        </Panel>
        <PageFoot share={false} />
      </div>
    );
  }
  const side = qrSide(SHARE_QR_ROWS, QR_QUIET_ZONE_MODULES);
  return (
    <div className="app">
      <header className="app-head">
        <div>
          <h1>Share this site</h1>
          <p className="app-sub">
            A code to scan, and the address to type · <a href="#">back to the dashboard</a>
          </p>
        </div>
      </header>

      <Panel title="Scan to open the dashboard">
        <div className="share">
          {/* Black on white whatever the page's colours: a scanner needs a
              dark code on a light ground, and this site's ground is dark.
              The white square is the code's quiet zone, so nothing may be
              drawn on it or laid over its edge. */}
          <svg
            className="share-qr"
            viewBox={`0 0 ${side} ${side}`}
            role="img"
            aria-label={`QR code: scanning it opens this dashboard at ${SITE_URL}`}
            shapeRendering="crispEdges"
          >
            <rect width={side} height={side} fill="#fff" />
            <path d={qrPathData(SHARE_QR_ROWS, QR_QUIET_ZONE_MODULES)} fill="#000" />
          </svg>
          {printed}
          <p className="muted small">
            Point a phone&rsquo;s camera at the code to open the dashboard, or type the address under it.
          </p>
          {/* Only where views are counted: a build with no count address
              (Skydive Arizona's, 2026-12-05) counts nothing, and the
              sentence would claim a count that is not kept. */}
          {PAGE_COUNT_HOST !== null && (
            <p className="muted small">
              The code&rsquo;s address carries a tag (?ref={SHARE_QR_REF}) so the site can count how many visits
              began with a scan; counting sets no cookies.
            </p>
          )}
        </div>
      </Panel>

      <PageFoot share={false} />
    </div>
  );
}
