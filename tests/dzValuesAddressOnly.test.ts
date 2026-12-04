import { describe, expect, it, vi } from 'vitest';
import { ADDRESSES, appAt, textOf } from './support/appAt';

/* The app built for the sample config with two addresses added and nothing
 * else: a page address, and a repository on GitHub that is not LSPC's.
 * No count address. The cases between "no address at all" (the sample
 * config) and "everything of its own" (the fourth test config):
 *
 * - an address with no count address counts nowhere;
 * - a repository of its own on GitHub gets the links that are its own
 *   (the source, a new issue for a citations review) and none to a
 *   write-up, since the write-ups a card names are files of LSPC's
 *   repository. With any repository set, each such link once led to
 *   LSPC's document paths inside it, the club's sign among them (the
 *   adversarial review of 2026-12-02). */

vi.mock('../src/config/dz', async (original) => {
  const blank = JSON.parse(JSON.stringify((await import('../src/config/dz/blank.json')).default)) as Record<string, unknown>;
  blank.page = { url: 'https://zone.example.org/wx/', repoUrl: 'https://github.com/example/zone' };
  return (await import('./support/dzMock')).mockedDz(await original<typeof import('../src/config/dz')>(), blank);
});

describe('an address of its own, and no count address', () => {
  it('counts page views on no host, though it has a host of its own', async () => {
    const { PAGE_COUNT_ENDPOINT, PAGE_COUNT_HOST } = await import('../src/config/pageCount');
    const { SITE_URL } = await import('../src/config/site');
    expect(SITE_URL).toBe('https://zone.example.org/wx/');
    expect(PAGE_COUNT_ENDPOINT).toBeNull();
    expect(PAGE_COUNT_HOST).toBeNull();
  });

  it('prints its address on the Share page and draws no code, the committed one being another site’s', async () => {
    const html = await appAt('#share', '/');
    expect(html).toContain('<a href="https://zone.example.org/wx/"><span>https://zone.example.org/</span><span>wx/</span></a>');
    expect(html).not.toContain('share-qr');
    expect(textOf(html)).toContain('No QR code has been made for this address');
  });
});

describe('a repository of its own on GitHub', () => {
  it('is linked as the source, by GitHub’s name', async () => {
    const { SITE_PAGES } = await import('../src/components/sitePages');
    expect(SITE_PAGES.find((p) => p.label === 'Source on GitHub')?.href).toBe('https://github.com/example/zone');
  });

  it('takes a citations review as a new issue there', async () => {
    const html = await appAt('#citations', '/');
    expect(html).toContain('Send as a GitHub issue');
    expect(html).toContain('href="https://github.com/example/zone/issues/new?title=');
    expect(html).not.toContain('amelia-m');
  });

  it('is not where the cards’ write-ups are: no link to a file of LSPC’s repository under its name, on any page', async () => {
    const { repoDoc } = await import('../src/config/site');
    expect(repoDoc('docs/nws-gust-archive.md')).toBeUndefined();
    const { CITATIONS } = await import('../src/config/thresholds');
    expect(CITATIONS.lspcWaiver.url).toBe('');
    for (const { name, hash, pathname } of ADDRESSES) {
      const html = await appAt(hash, pathname);
      expect(html, name).not.toContain('/blob/main/');
      // No address for the club's transcription (the citations page's own
      // words still name the file, as LSPC's claim was written).
      expect(html, name).not.toMatch(/href="[^"]*lspc-waivered-wind-limits/);
      expect(html.match(/<a(?![^>]*\shref="[^"]+")[^>]*>/g) ?? [], name).toEqual([]);
    }
  });
});
