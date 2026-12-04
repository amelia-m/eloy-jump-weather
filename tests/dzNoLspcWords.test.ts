import { afterEach, describe, expect, it, vi } from 'vitest';
import { ADDRESSES, appAt, textOf } from './support/appAt';

/* No page of a build for another config prints a word of LSPC's from
 * among the values that have moved behind the config: its place, its
 * stations, its links, its two addresses and its count address.
 *
 * Until 2026-12-02 the tests of the other configs looked for an LSPC word
 * in seven places, and two changes that put LSPC's repository back on such
 * a page (the club citation's link and the forecast-gust note's link
 * falling back to it when the config names none) passed every one of them
 * (the adversarial review of that day). This renders every address the app
 * answers, for each of three configs, and searches each page's markup and
 * text for the whole list.
 *
 * Words still typed for LSPC that have not moved are not this test's
 * (wind tiers, dated facts, wording, research pages: scope rows 4, 6 and
 * 7). Where one of them carries a station's or the field's name, it is
 * listed below by its exact words and taken out before the search, so the
 * list is the whole of what is left and nothing else can hide behind it.
 *
 * A static render has no data in it, so a sentence a card prints only
 * with a report or a forecast is not seen here; the cards that had such a
 * sentence are rendered with data in tests/dzValuesFourth.test.ts. */

const LSPC_WORDS = [
  'amelia-m',
  'skydivelspc',
  'burble',
  'goatcounter',
  'lspc-weather',
  'Weeping Water',
  'Brown’s Airport',
  'NE69',
  'KPMV',
  'Plattsmouth',
  'KOAX_loop',
  'station/KOAX',
  '(KOAX)',
  'KOFF',
  'Offutt',
  'KOMA',
  'KLNK',
  'KMLE',
  'KAFK',
  'NE_ASOS',
  'Nebraska',
  'state=NE',
  '40.87',
  '-96.1085',
  'America/Chicago',
];

/** Typed for LSPC and not yet moved, each with the row it waits for. */
const STILL_TYPED = [
  // Row 7, the research pages: a page's title in the list of pages, on
  // the page itself and on About. (The ceiling page's description went
  // with the page from builds that do not name it, 2026-12-04.)
  'How far the wind forecasts were from KPMV',
  'this dashboard’s decode of the latest KPMV observation against usairnet’s page',
  'Against KPMV’s measured wind over 369 hours',
  // Rows 4 and 6, the citations page's claims as written for LSPC.
  'KPMV’s altimeter setting is reduced to the drop zone’s 1,182 ft, not KPMV’s own 1,204 ft',
  'Brown’s Airport is at 1,182 ft MSL',
];

const CONFIGS: Record<string, () => Promise<unknown>> = {
  'the fourth, test-only config': async () => (await import('./fixtures/dz/fourth.json')).default,
  'Skydive Arizona’s': async () => (await import('../src/config/dz/sdaz.json')).default,
  'the sample’s': async () => (await import('../src/config/dz/blank.json')).default,
};

afterEach(() => {
  vi.doUnmock('../src/config/dz');
  vi.resetModules();
});

describe('no word of LSPC’s among the values that have moved', () => {
  it.each(Object.keys(CONFIGS))('on any page built for %s', async (which) => {
    const json = await CONFIGS[which]();
    vi.resetModules();
    vi.doMock('../src/config/dz', async (original) =>
      (await import('./support/dzMock')).mockedDz(await original<typeof import('../src/config/dz')>(), json),
    );
    // A config's own values are not LSPC's on its pages: the sample
    // config's station is KPMV, at LSPC's point, by design.
    const own = JSON.stringify(json);
    const words = LSPC_WORDS.filter((w) => !own.includes(w));
    expect(words.length).toBeGreaterThan(12);
    const found: string[] = [];
    const typedSeen = new Set<string>();
    for (const { name, hash, pathname } of ADDRESSES) {
      const html = await appAt(hash, pathname);
      let text = textOf(html);
      let markup = html.replace(/&#x27;/g, "'");
      for (const phrase of STILL_TYPED) {
        if (text.includes(phrase)) typedSeen.add(phrase);
        text = text.split(phrase).join(' ');
        markup = markup.split(phrase).join(' ');
      }
      for (const w of words) {
        if (text.includes(w)) found.push(`${name}: "${w}" in the text`);
        // Addresses and attributes, which the text does not hold.
        else if (markup.replace(/>[^<]*</g, '><').includes(w)) found.push(`${name}: "${w}" in an attribute`);
      }
    }
    expect(found).toEqual([]);
    // Each listed phrase is still there to be listed, where its words are
    // not the config's own: one that has gone is taken off the list.
    expect(STILL_TYPED.filter((p) => !typedSeen.has(p) && words.some((w) => p.includes(w)))).toEqual([]);
  });

  it('finds such a word where there is one: LSPC’s own pages', async () => {
    vi.resetModules();
    const lspc = (await import('../src/config/dz/lspc.json')).default;
    vi.doMock('../src/config/dz', async (original) =>
      (await import('./support/dzMock')).mockedDz(await original<typeof import('../src/config/dz')>(), lspc, false),
    );
    const jumpers = await appAt('', '/');
    const about = await appAt('#about', '/');
    const share = await appAt('#share', '/');
    expect(textOf(jumpers)).toContain('Weeping Water');
    expect(jumpers).toContain('KOAX_loop');
    expect(about).toContain('skydivelspc');
    expect(share).toContain('amelia-m');
  });
});
