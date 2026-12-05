/**
 * The one place a QR library is used: turning an address into the rows of
 * modules the Share page draws (src/domain/qrPath.ts has the row format).
 * Kept apart from scripts/shareQr.ts, which writes a file on import, so a
 * test can make the code again and hold the committed one to it.
 *
 * The library is qrcode-generator (Kazuhiko Arase, MIT), a dev dependency:
 * one package with no dependencies of its own and its own types, where the
 * other common choice, `qrcode`, brings pngjs and yargs with it and needs a
 * second package for types (read on the registry, 2026-11-30). It is never
 * imported under src/, so it is not in the site's bundle.
 */
import qrcode from 'qrcode-generator';

export type QrLevel = 'L' | 'M' | 'Q' | 'H';

/** `text` as a QR code at error correction `level`, in the smallest version
 *  that holds it (the library's type 0), as rows of '1' (dark) and '0'. */
export function qrRows(text: string, level: QrLevel): string[] {
  const code = qrcode(0, level);
  code.addData(text, 'Byte');
  code.make();
  const n = code.getModuleCount();
  return Array.from({ length: n }, (_, row) =>
    Array.from({ length: n }, (_, col) => (code.isDark(row, col) ? '1' : '0')).join(''),
  );
}

/**
 * A drop zone's config file, as text, with `rows` as its `page.qrRows`: any
 * rows already there taken out, the new ones put straight after
 * `page.url`, which they are the code of. Text in and text out, and not
 * JSON parsed and written again, so the rest of the file keeps its own
 * spelling (LSPC's escapes its dashes, and a rewrite would change every
 * one). Throws where the file has no `page.url` to put the rows after.
 */
export function withQrRows(json: string, rows: readonly string[]): string {
  const pageAt = json.indexOf('\n  "page": {');
  if (pageAt < 0) throw new Error('The config has no "page" block, so there is no address to make a code for.');
  const head = json.slice(0, pageAt);
  let page = json.slice(pageAt);
  // Out first, with the comma after them; then a comma left before the
  // block's close by rows that were last.
  page = page.replace(/\n {4}"qrRows": \[[^\]]*\],?/, '').replace(/,(\n {2}\})/, '$1');
  const url = /\n {4}"url": "[^"\n]*"(,?)/.exec(page);
  if (url === null) throw new Error('The config\'s "page" block has no "url", so there is no address to make a code for.');
  const last = url[1] === '';
  const block = ['    "qrRows": [', ...rows.map((r, i) => `      "${r}"${i < rows.length - 1 ? ',' : ''}`), `    ]${last ? '' : ','}`].join('\n');
  const end = url.index + url[0].length;
  page = `${page.slice(0, url.index)}${url[0]}${last ? ',' : ''}\n${block}${page.slice(end)}`;
  return head + page;
}
