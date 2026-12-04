/**
 * Make the Share page's QR code and write it where the page reads it
 * (src/config/shareQrRows.ts, committed). Run by hand, once, and again
 * only when the address or the level in src/config/share.ts changes:
 *
 *   npx tsx scripts/shareQr.ts
 *
 * The file is written with the address the rows are the code of. Rows
 * made for another address are left alone unless `--replace` is given.
 *
 * Made here and not in the browser so the site ships no QR library and
 * asks no service for the picture; the page draws the committed rows
 * (src/domain/qrPath.ts). tests/sharePage.test.ts fails when the committed
 * rows are not what this would write.
 */
// First: the drop zone's config, for the address the code opens.
import '../src/config/dz/forNode';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SHARE_QR_LEVEL, SHARE_QR_URL } from '../src/config/share';
import { SHARE_QR_ROWS_FOR } from '../src/config/shareQrRows';
import { qrRows, shareQrRowsSource } from './qrRows';

const out = fileURLToPath(new URL('../src/config/shareQrRows.ts', import.meta.url));
// A config that gives the site no address has no code to make, and the
// rows already committed are another site's: say so and leave them be.
if (SHARE_QR_URL === undefined) {
  console.error('The chosen config gives the site no address (page.url), so there is no QR code to write.');
  process.exit(1);
}
// One rows file serves every build, and the build for the address it was
// made for stops when the rows are another's. So rows made for a
// different address are replaced only when asked: a run under another
// drop zone's config would otherwise leave LSPC's build without its code.
if (SHARE_QR_ROWS_FOR !== SHARE_QR_URL && !process.argv.includes('--replace')) {
  console.error(`The committed rows are the code for ${SHARE_QR_ROWS_FOR}, and the chosen config's address is ${SHARE_QR_URL}. To replace them, run again with --replace; the build for the first address will then stop until its rows are made again.`);
  process.exit(1);
}
const rows = qrRows(SHARE_QR_URL, SHARE_QR_LEVEL);
writeFileSync(out, shareQrRowsSource(rows, SHARE_QR_URL));
console.log(`Wrote ${rows.length} x ${rows.length} modules for ${SHARE_QR_URL} (level ${SHARE_QR_LEVEL}) to ${out}`);
