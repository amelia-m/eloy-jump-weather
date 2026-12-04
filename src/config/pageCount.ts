import { DZ } from './dz';
import { SITE_URL } from './site';

/**
 * Where the dashboard's page views are counted: the address the build's
 * config names (`extras.pageCount.endpoint`), and nowhere where it names
 * none. Null turns counting off.
 *
 * LSPC's is the maintainer's GoatCounter site `amelia-m`, the same one her
 * personal site counts to, so the dashboard's views sit in that one
 * dashboard under /lspc-weather/ paths, which its path filter tells from
 * the personal site's (they start `/`). On 2026-11-02 it pointed at a site
 * of its own, `lspc-weather`, which did not exist on the account: its root
 * page answered "error 400: no site at this domain" (the maintainer's
 * browser, 2026-11-03; the count endpoint presumed the same), and a day's
 * views were counted nowhere. Back there since 2026-11-03
 * (docs/page-counts.md).
 *
 * From the config since 2026-12-02. Until then the address was typed here
 * while the counted host below followed the config, so any drop zone
 * whose config gave its page an address sent its readers' views to LSPC's
 * counter (two reviews of that day).
 *
 * The build's Content-Security-Policy names this URL in img-src, since
 * the count is sent as an image request: vite.config.ts builds the policy
 * from this constant (src/config/contentPolicy.ts), so a build with no
 * count address allows no counter host.
 */
export const PAGE_COUNT_ENDPOINT: string | null = DZ.extras?.pageCount?.endpoint ?? null;

/** The one host whose views are counted: the deployed site. A fork
 *  deployed to its own github.io, a preview and a dev server all have
 *  another host, and would otherwise be counted as this site's views
 *  under the same paths. */
// Null where the config gives the site no address, or no count address:
// no view is then counted from anywhere.
export const PAGE_COUNT_HOST: string | null = SITE_URL === undefined || PAGE_COUNT_ENDPOINT === null ? null : new URL(SITE_URL).hostname;
