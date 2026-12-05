/**
 * Make the Share page's QR code for the chosen drop zone's address and write
 * it into that drop zone's config, as `page.qrRows` (committed). Run by
 * hand, once per config, and again only when the address or the level in
 * src/config/share.ts changes:
 *
 *   DZ_CONFIG=sdaz DZ_PREVIEW=1 npx tsx scripts/shareQr.ts
 *
 * Each config holds its own code, so a build carries its own and no other
 * drop zone's (before 2026-12-05 one rows file served every build, and
 * making the code for one address stopped the build for the other).
 *
 * Made here and not in the browser so the site ships no QR library and
 * asks no service for the picture; the page draws the rows
 * (src/domain/qrPath.ts). A build stops, and tests/shareCode.test.ts
 * fails, when a config's rows are not what this would write.
 */
// First: the drop zone's config, for the address the code opens.
import '../src/config/dz/forNode';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DZ_CONFIG_ENV, dzConfigPath } from '../src/config/dz/load';
import { SHARE_QR_LEVEL, SHARE_QR_URL } from '../src/config/share';
import { qrRows, withQrRows } from './qrRows';

if (SHARE_QR_URL === undefined) {
  console.error('The chosen config gives the site no address (page.url), so there is no QR code to write.');
  process.exit(1);
}
const out = resolve(dzConfigPath(process.env[DZ_CONFIG_ENV]));
const rows = qrRows(SHARE_QR_URL, SHARE_QR_LEVEL);
writeFileSync(out, withQrRows(readFileSync(out, 'utf8'), rows));
console.log(`Wrote ${rows.length} x ${rows.length} modules for ${SHARE_QR_URL} (level ${SHARE_QR_LEVEL}) into ${out}`);
