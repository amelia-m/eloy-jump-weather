import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SharePage } from '../src/components/SharePage';
import { SHARE_CODE_IS_OURS, SHARE_QR_LEVEL, SHARE_QR_REF, SHARE_QR_ROWS, SHARE_QR_URL } from '../src/config/share';
import { SITE_URL } from '../src/config/site';
import { sameRows, shareCodeFault, shareQrUrl } from '../src/domain/shareCode';
import { qrRows, withQrRows } from '../scripts/qrRows';
import lspcJson from '../src/config/dz/lspc.json';
import sdazJson from '../src/config/dz/sdaz.json';
import blankJson from '../src/config/dz/blank.json';
import { readFileSync } from 'node:fs';

/* The Share page's code and the address it is for (src/domain/shareCode.ts):
 * the rules that keep one drop zone's QR code off another's page. The
 * rows are in each config (`page.qrRows`) since 2026-12-05; on 2026-12-02,
 * when one rows file served every build, a config with an address of its
 * own drew LSPC's code over that address. These hold under any config: what LSPC's own page draws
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

const CONFIGS = { lspc: lspcJson, sdaz: sdazJson, blank: blankJson } as Record<string, { page?: { url?: string; qrRows?: string[] } }>;

describe('each config’s rows', () => {
  it('are the code of that config’s own address, for every config that has rows', () => {
    const checked: string[] = [];
    for (const [name, c] of Object.entries(CONFIGS)) {
      if (c.page?.qrRows === undefined) continue;
      expect(c.page.url, `${name} has rows and no address`).toBeDefined();
      expect(
        sameRows(c.page.qrRows, qrRows(shareQrUrl(c.page.url!, SHARE_QR_REF), SHARE_QR_LEVEL)),
        `${name}.json's page.qrRows are not the code for its address: run \`DZ_CONFIG=${name} DZ_PREVIEW=1 npx tsx scripts/shareQr.ts\``,
      ).toBe(true);
      checked.push(name);
    }
    // LSPC's and Skydive Arizona's have addresses and so codes; the blank
    // sample has neither. Fails if a config's rows go missing unnoticed.
    expect(checked).toEqual(['lspc', 'sdaz']);
  });

  it('are this build’s own: the chosen config’s, and only where it gives an address', () => {
    expect(SHARE_CODE_IS_OURS).toBe(SHARE_QR_ROWS !== undefined);
    if (SITE_URL === undefined) expect(SHARE_QR_ROWS).toBeUndefined();
    else expect(SHARE_QR_ROWS === undefined || sameRows(SHARE_QR_ROWS, qrRows(SHARE_QR_URL!, SHARE_QR_LEVEL))).toBe(true);
  });
});

describe('the script’s writer', () => {
  const lspcText = readFileSync('src/config/dz/lspc.json', 'utf8');
  const sdazText = readFileSync('src/config/dz/sdaz.json', 'utf8');

  it('writes the committed files as they are: running it again changes nothing', () => {
    expect(withQrRows(lspcText, lspcJson.page.qrRows)).toBe(lspcText);
    expect(withQrRows(sdazText, sdazJson.page.qrRows)).toBe(sdazText);
  });

  it('puts new rows straight after the address, replaces old ones, and touches nothing else', () => {
    const rows = ['101', '010'];
    const out = withQrRows(lspcText, rows);
    const parsed = JSON.parse(out);
    expect(parsed.page.qrRows).toEqual(rows);
    expect(Object.keys(parsed.page).indexOf('qrRows')).toBe(Object.keys(parsed.page).indexOf('url') + 1);
    expect({ ...parsed, page: { ...parsed.page, qrRows: undefined } }).toEqual({ ...lspcJson, page: { ...lspcJson.page, qrRows: undefined } });
    // LSPC's file spells its dashes as escapes, and keeps them.
    expect(out.match(/\\u2014/g)?.length).toBe(lspcText.match(/\\u2014/g)?.length);
  });

  it('adds rows where the address is the block’s last field, with the commas right', () => {
    const json = '{\n  "page": {\n    "title": "T",\n    "url": "https://x.example/"\n  }\n}\n';
    const out = withQrRows(json, ['1']);
    expect(JSON.parse(out).page).toEqual({ title: 'T', url: 'https://x.example/', qrRows: ['1'] });
    expect(withQrRows(out, ['0'])).toBe(withQrRows(json, ['0']));
  });

  it('refuses a config with no address to put them after', () => {
    expect(() => withQrRows('{\n  "page": {\n    "title": "T"\n  }\n}\n', ['1'])).toThrow('no "url"');
    expect(() => withQrRows('{\n  "site": {}\n}\n', ['1'])).toThrow('no "page" block');
  });
});

describe('a build’s code', () => {
  const url = 'https://example.org/h2-weather/?ref=qr';
  const made = qrRows(url, SHARE_QR_LEVEL);
  const other = qrRows('https://amelia-m.github.io/lspc-weather/?ref=qr', SHARE_QR_LEVEL);

  it('is a fault on any build when the rows are another address’s code, naming the address and the remedy', () => {
    for (const required of [true, false]) {
      const fault = shareCodeFault({ url, rows: other, made, required });
      expect(fault).toContain(`is not the code of its address, ${url}`);
      expect(fault).toContain('npx tsx scripts/shareQr.ts');
    }
  });

  it('is a fault when missing only where required, that is not on a preview', () => {
    expect(shareCodeFault({ url, rows: undefined, made, required: true })).toContain('no QR code for it (page.qrRows)');
    expect(shareCodeFault({ url, rows: undefined, made, required: false })).toBeUndefined();
  });

  it('is no fault where the rows are the code made again from the address', () => {
    expect(shareCodeFault({ url, rows: made, made, required: true })).toBeUndefined();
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
