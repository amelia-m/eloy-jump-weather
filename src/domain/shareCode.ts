/**
 * The Share page's QR code and the address it is for: the rules that keep
 * one drop zone's code off another's page. The rows of a code are made
 * beforehand and committed (src/config/shareQrRows.ts), one file for the
 * repository, so a build for another address has rows that open a site
 * that is not its own. On 2026-12-02 a config with its own address drew
 * LSPC's code over its own address (two reviews of that day).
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
 * What is wrong with the committed rows for a build whose code should open
 * `url`, or nothing: the rows say which address they were made for
 * (`rowsFor`), and `made` is the code made again from `url`, since the
 * label beside the rows is only what a script once wrote. One sentence
 * with the remedy, for the build that stops on it.
 */
export function shareCodeFault(p: { url: string; rowsFor: string; rows: readonly string[]; made: readonly string[] }): string | undefined {
  if (p.rowsFor === p.url && sameRows(p.rows, p.made)) return undefined;
  const whose = p.rowsFor === p.url ? `are labelled for ${p.url} and are not its code` : `were made for ${p.rowsFor}, and this build’s address is ${p.url}`;
  return `The Share page’s QR code rows (src/config/shareQrRows.ts) ${whose}: run "npx tsx scripts/shareQr.ts" for this config and commit the rows.`;
}
