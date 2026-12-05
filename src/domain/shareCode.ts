/**
 * The Share page's QR code and the address it is for: the rules that keep
 * one drop zone's code off another's page. The rows of a code are made
 * beforehand and committed in each drop zone's config (`page.qrRows`). On
 * 2026-12-02, when one rows file served every build, a config with its own
 * address drew LSPC's code over its own address (two reviews of that day);
 * since 2026-12-05 each config holds its own.
 *
 * Pure: the address, the rows and a freshly made code are all passed in.
 */

/**
 * What the code opens: the site's address with the one tag that counts a
 * scan (`ref`, which GoatCounter reads as where a visit came from). Put in
 * through the address's own query, so an address that already has a query
 * or a fragment keeps both in their places: appended as text, the tag
 * made a second "?" of the first and vanished behind a "#".
 */
export function shareQrUrl(siteUrl: string, ref: string): string {
  const url = new URL(siteUrl);
  url.searchParams.set('ref', ref);
  return url.toString();
}

/** Whether two codes are the same, module for module. */
export function sameRows(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((row, i) => row === b[i]);
}

/**
 * What is wrong with a build's QR code, or nothing. `rows` are the config's
 * (`page.qrRows`), `made` the code made again from `url`, since rows a
 * script once wrote may be for an address the config has since changed.
 * Rows that are not the code of the address are a fault on any build: the
 * page would draw them. No rows at all are a fault only where `required`
 * (a build that is not a preview has no excuse for a Share page without
 * its code). One sentence with the remedy, for the build that stops on it.
 */
export function shareCodeFault(p: { url: string; rows: readonly string[] | undefined; made: readonly string[]; required: boolean }): string | undefined {
  const remedy = `run "DZ_CONFIG=<config> npx tsx scripts/shareQr.ts" for this config and commit it`;
  if (p.rows === undefined) return p.required ? `The config gives the address ${p.url} and no QR code for it (page.qrRows): ${remedy}.` : undefined;
  if (sameRows(p.rows, p.made)) return undefined;
  return `The config's QR code (page.qrRows) is not the code of its address, ${p.url}: ${remedy}.`;
}
