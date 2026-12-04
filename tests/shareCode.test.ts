import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SharePage } from '../src/components/SharePage';
import { SHARE_CODE_IS_OURS, SHARE_QR_LEVEL, SHARE_QR_REF, SHARE_QR_URL } from '../src/config/share';
import { SHARE_QR_ROWS, SHARE_QR_ROWS_FOR } from '../src/config/shareQrRows';
import { SITE_URL } from '../src/config/site';
import { sameRows, shareCodeFault, shareQrUrl } from '../src/domain/shareCode';
import { qrRows, shareQrRowsSource } from '../scripts/qrRows';

/* The Share page's code and the address it is for (src/domain/shareCode.ts):
 * the rules that keep one drop zone's QR code off another's page. The
 * committed rows are one file for the repository; on 2026-12-02 a config
 * with an address of its own drew LSPC's code over that address, labelled
 * as opening it. These hold under any config: what LSPC's own page draws
 * is tests/sharePage.test.ts. */

describe('the address a code opens', () => {
  it('is the site’s address with the scan tag, as it always was for a plain address', () => {
    expect(shareQrUrl('https://amelia-m.github.io/lspc-weather/', 'qr')).toBe('https://amelia-m.github.io/lspc-weather/?ref=qr');
    expect(shareQrUrl('https://example.org/dz', 'qr')).toBe('https://example.org/dz?ref=qr');
  });

  it('keeps an address’s own query and fragment in their places', () => {
    // Appended as text these gave "?dz=eloy?ref=qr", and a tag behind the
    // "#" that no server ever saw.
    expect(shareQrUrl('https://x.example/?dz=eloy', 'qr')).toBe('https://x.example/?dz=eloy&ref=qr');
    expect(shareQrUrl('https://x.example/page#now', 'qr')).toBe('https://x.example/page?ref=qr#now');
    expect(new URL(shareQrUrl('https://x.example/?ref=old', 'qr')).searchParams.getAll('ref')).toEqual(['qr']);
  });
});

describe('the committed rows', () => {
  it('are the code of the address written beside them, whichever config the run is for', () => {
    expect(
      sameRows(SHARE_QR_ROWS, qrRows(SHARE_QR_ROWS_FOR, SHARE_QR_LEVEL)),
      'src/config/shareQrRows.ts does not hold the code for the address it names: run `npx tsx scripts/shareQr.ts` and commit it',
    ).toBe(true);
    expect(new URL(SHARE_QR_ROWS_FOR).searchParams.get('ref')).toBe(SHARE_QR_REF);
  });

  it('are this build’s own only when that address is the one this build’s code opens', () => {
    expect(SHARE_CODE_IS_OURS).toBe(SHARE_QR_URL !== undefined && SHARE_QR_URL === SHARE_QR_ROWS_FOR);
    if (SITE_URL === undefined) expect(SHARE_CODE_IS_OURS).toBe(false);
  });

  it('are written by the script with the address they are for', () => {
    const source = shareQrRowsSource(['101', '010', '111'], 'https://x.example/dz/?ref=qr');
    expect(source).toContain("export const SHARE_QR_ROWS_FOR = 'https://x.example/dz/?ref=qr';");
    expect(source).toContain("export const SHARE_QR_ROWS: readonly string[] = [\n  '101',\n  '010',\n  '111',\n];");
    // What it writes for the committed address and rows is the committed file's two values.
    const again = shareQrRowsSource(SHARE_QR_ROWS, SHARE_QR_ROWS_FOR);
    expect(again).toContain(`export const SHARE_QR_ROWS_FOR = '${SHARE_QR_ROWS_FOR}';`);
    expect(again.match(/^ {2}'[01]+',$/gm)).toHaveLength(SHARE_QR_ROWS.length);
  });
});

describe('a build whose address the rows were not made for', () => {
  const url = 'https://example.org/h2-weather/?ref=qr';
  const made = qrRows(url, SHARE_QR_LEVEL);

  it('has a fault to stop on, naming both addresses and the remedy', () => {
    const fault = shareCodeFault({ url, rowsFor: SHARE_QR_ROWS_FOR, rows: SHARE_QR_ROWS, made });
    expect(fault).toContain(`were made for ${SHARE_QR_ROWS_FOR}`);
    expect(fault).toContain(`this build’s address is ${url}`);
    expect(fault).toContain('npx tsx scripts/shareQr.ts');
  });

  it('has one too where the label is right and the rows are not: the label is only what a script wrote', () => {
    const fault = shareCodeFault({ url, rowsFor: url, rows: SHARE_QR_ROWS, made });
    expect(fault).toContain(`are labelled for ${url} and are not its code`);
  });

  it('has none where the rows are the code made again from the address', () => {
    expect(shareCodeFault({ url, rowsFor: url, rows: made, made })).toBeUndefined();
    expect(shareCodeFault({ url: SHARE_QR_ROWS_FOR, rowsFor: SHARE_QR_ROWS_FOR, rows: SHARE_QR_ROWS, made: qrRows(SHARE_QR_ROWS_FOR, SHARE_QR_LEVEL) })).toBeUndefined();
  });

  it('compares codes module for module', () => {
    expect(sameRows(['10', '01'], ['10', '01'])).toBe(true);
    expect(sameRows(['10', '01'], ['10', '00'])).toBe(false);
    expect(sameRows(['10', '01'], ['10'])).toBe(false);
  });
});

describe('the Share page, told the committed code is not its own', () => {
  // Drawn only where the build has an address at all: with none the page
  // says the address is not set, whatever it is told about the code.
  const html = renderToStaticMarkup(createElement(SharePage, { codeIsOurs: false }));

  it('draws no code', () => {
    expect(html).not.toContain('share-qr');
    expect(html).not.toContain('<svg');
    expect(html).not.toContain('<path');
  });

  it.skipIf(SITE_URL === undefined)('prints the address and says no code has been made for it [needs a config with an address]', () => {
    expect(html).toContain(`<p class="share-url"><a href="${SITE_URL}">`);
    expect(html).toContain('No QR code has been made for this address, so there is none to scan here.');
    expect(html).not.toContain('Scan to open');
    expect(html).not.toContain('?ref=');
  });

  it.skipIf(SITE_URL !== undefined)('says the address is not set [needs a config with no address]', () => {
    expect(html).toContain('This site’s address is not set, so there is no code or link to share.');
    expect(html).toContain('>No address to share</h2>');
    expect(html).not.toContain('Scan to open');
  });
});
