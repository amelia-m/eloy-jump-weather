/**
 * The built site's Content-Security-Policy, as a function of the two
 * things in it that follow a build's config: where page views are counted
 * and which hosts the app may ask for data. GitHub Pages cannot set
 * response headers, so vite.config.ts ships the policy as a <meta> tag.
 *
 * A function, and here, so a test can make the policy for any build and
 * read it. Until 2026-12-02 it was a list typed into vite.config.ts with
 * LSPC's count address in it, so a build for another drop zone allowed,
 * and sent, its readers' page views to LSPC's counter (the review of that
 * day); the tests held it by reading that file's text.
 *
 * - style-src needs 'unsafe-inline' because React style={{...}}
 *   attributes are inline styles.
 * - img-src allows radar.weather.gov for the radar loop image,
 *   tiles.arcgis.com for FAA's VFR sectional tiles on the Sectional card,
 *   basemap.nationalmap.gov for USGS's aerial imagery under the jump-run
 *   line on the Drift card (`DZ_IMAGERY_TILES`; a test holds the two), and
 *   the count address alone where the config names one, which page counts
 *   are sent to as an image request (src/config/pageCount.ts,
 *   docs/page-counts.md). No counter host at all where it names none.
 * - connect-src covers the live APIs (NWS, Open-Meteo, and the Iowa
 *   Environmental Mesonet for the observation), the TAF relay once it is
 *   set (src/config/tafRelay.ts, `connectSources`), and 'self', for the
 *   parity summary the #parity page fetches from beside the site.
 */
export function contentSecurityPolicy(p: {
  /** The one address page views are sent to, or null where none is counted. */
  countEndpoint: string | null;
  /** The origins the app may fetch from, beside its own. */
  connect: readonly string[];
}): string {
  const images = ["'self'", 'data:', 'https://radar.weather.gov', 'https://tiles.arcgis.com', 'https://basemap.nationalmap.gov', ...(p.countEndpoint == null ? [] : [p.countEndpoint])];
  return [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `img-src ${images.join(' ')}`,
    `connect-src 'self' ${p.connect.join(' ')}`,
    "base-uri 'self'",
    "form-action 'none'",
    "object-src 'none'",
  ].join('; ');
}
