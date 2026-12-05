import { describe, expect, it, vi } from 'vitest';
import { appAt, cardOf } from './support/appAt';
import { AWC_TAF_PRIMARY, DATA_SOURCES, OBSERVATION_SOURCES, RADAR_SOURCE } from '../src/config/sources';
import { fetchTafForChain } from '../src/api/nws';
import { describeLspc } from './support/lspc';

/* Where each card says its figures come from: the "Data:" line under it,
 * the flag list's "Flag values from", and the link on Data health's row.
 * Since 2026-12-02 the observation's feeds, the radar and the nearest TAF
 * station's page are made from the drop zone's config, and four changes
 * to which of them a card lists passed every unit test (the adversarial
 * review of that day; only the page comparison, run by hand, caught
 * three). These hold each line to the sources the build was made with,
 * under any config, and to LSPC's own words and addresses under LSPC's. */

/** The links of a "Data:" line: each source's label and address, in
 *  order, a licence's link left out. */
function dataLine(card: string): { label: string; url: string }[] {
  const at = card.lastIndexOf('Data: ');
  if (at === -1) return [];
  const line = card.slice(at, card.indexOf('</p>', at) === -1 ? undefined : card.indexOf('</p>', at));
  return [...line.matchAll(/<a href="([^"]*)" target="_blank" rel="noopener noreferrer">([^<]*)<\/a>( \()?/g)]
    .filter((_link, i, all) => i === 0 || all[i - 1][3] === undefined)
    .map((m) => ({ label: m[2], url: m[1].replace(/&amp;/g, '&') }));
}
const plain = (sources: readonly { label: string; url: string }[]): { label: string; url: string }[] => sources.map(({ label, url }) => ({ label, url }));

describe('the cards that show the report', () => {
  it('Current conditions names every feed the station has, in order, and nothing else', async () => {
    const card = cardOf(await appAt('', '/'), 'Current conditions');
    expect(card).not.toBe('');
    expect(dataLine(card)).toEqual(plain(OBSERVATION_SOURCES));
  });

  it('Wind names every feed the station has, in order, after the forecast’s sources (the observed surface wind heads it since 2026-12-04)', async () => {
    const card = cardOf(await appAt('', '/'), 'Wind');
    expect(card).toContain('surface-observed');
    expect(card).toContain(' · observed: ');
    expect(dataLine(card).slice(-OBSERVATION_SOURCES.length)).toEqual(plain(OBSERVATION_SOURCES));
  });

  it('Density altitude names them too, on the Pilots tab', async () => {
    const card = cardOf(await appAt('#pilots', '/'), 'Density altitude');
    expect(card).not.toBe('');
    expect(dataLine(card)).toEqual(plain(OBSERVATION_SOURCES));
  });

  it('Ceiling & sky names them first, then the NWS forecast', async () => {
    const line = dataLine(cardOf(await appAt('', '/'), 'Ceiling &amp; sky'));
    expect(line.slice(0, OBSERVATION_SOURCES.length)).toEqual(plain(OBSERVATION_SOURCES));
    expect(line[OBSERVATION_SOURCES.length]).toEqual(plain([DATA_SOURCES.nwsForecast])[0]);
  });
});

describe('the flag list and Data health', () => {
  it('the flag list says its values are from the station’s feeds and what is worked out here, and never from Open-Meteo', async () => {
    const html = await appAt('', '/');
    const at = html.indexOf('Flag values from:');
    expect(at).toBeGreaterThan(-1);
    const line = html.slice(at, html.indexOf('Each flag’s sources open from it', at));
    const links = [...line.matchAll(/<a href="([^"]*)"[^>]*>([^<]*)<\/a>/g)].map((m) => ({ label: m[2], url: m[1].replace(/&amp;/g, '&') }));
    expect(links).toEqual(plain([...OBSERVATION_SOURCES, DATA_SOURCES.computed]));
    expect(line).not.toContain('Open-Meteo');
  });

  it('Data health’s METAR row links the first feed the station has', async () => {
    const card = cardOf(await appAt('', '/'), 'Data health');
    const row = /<a href="([^"]*)" target="_blank" rel="noopener noreferrer">METAR \([^)]*\)<\/a>/.exec(card);
    expect(row?.[1].replace(/&amp;/g, '&')).toBe(OBSERVATION_SOURCES[0].url);
  });
});

describe('the Radar card', () => {
  it.skipIf(RADAR_SOURCE === undefined)('names its radar’s page as its source, and opens it from the image [needs a config with a radar]', async () => {
    const card = cardOf(await appAt('', '/'), 'Radar');
    expect(dataLine(card)).toEqual(plain([RADAR_SOURCE!]));
    expect(card).toContain(`<a class="radar-frame" href="${RADAR_SOURCE!.url}"`);
  });
});

describeLspc('LSPC’s own lines, word for word', () => {
  const IEM = { label: 'IEM observation · PMV', url: 'https://mesonet.agron.iastate.edu/sites/site.php?station=PMV&network=NE_ASOS' };
  const NWS = { label: 'NWS observation · KPMV', url: 'https://forecast.weather.gov/data/obhistory/KPMV.html' };

  it('are IEM’s page for PMV and then the NWS history page for KPMV, on every card that shows the report', async () => {
    expect(plain(OBSERVATION_SOURCES)).toEqual([IEM, NWS]);
    const jumpers = await appAt('', '/');
    expect(dataLine(cardOf(jumpers, 'Current conditions'))).toEqual([IEM, NWS]);
    expect(dataLine(cardOf(jumpers, 'Wind')).slice(-2)).toEqual([IEM, NWS]);
    expect(dataLine(cardOf(await appAt('#pilots', '/'), 'Density altitude'))).toEqual([IEM, NWS]);
    expect(dataLine(cardOf(jumpers, 'Ceiling &amp; sky')).map((s) => s.label)).toEqual([
      'IEM observation · PMV',
      'NWS observation · KPMV',
      'NWS forecast · NOAA',
      'usairnet · KPMV',
    ]);
  });

  it('are KOAX’s radar page, Offutt’s TAF on aviationweather.gov, and IEM’s page on Data health’s METAR row', async () => {
    expect(RADAR_SOURCE).toEqual({ label: 'NWS radar · KOAX', url: 'https://radar.weather.gov/station/KOAX/standard' });
    expect(AWC_TAF_PRIMARY).toEqual({ label: 'AWC TAF · KOFF', url: 'https://aviationweather.gov/data/taf/?ids=KOFF' });
    const jumpers = await appAt('', '/');
    expect(dataLine(cardOf(jumpers, 'Radar'))).toEqual([{ label: 'NWS radar · KOAX', url: 'https://radar.weather.gov/station/KOAX/standard' }]);
    expect(cardOf(jumpers, 'Data health')).toContain(`<a href="${IEM.url.replace(/&/g, '&amp;')}" target="_blank" rel="noopener noreferrer">METAR (KPMV)</a>`);
  });
});

describe('an empty TAF chain, as the fetch hook asks for it', () => {
  it('is not asked for, and the answer is "not asked", which is not "no TAF"', async () => {
    const asked = vi.fn(() => Promise.reject(new Error('no request may be made')));
    vi.stubGlobal('fetch', asked);
    try {
      expect(await fetchTafForChain([])).toBeUndefined();
      expect(asked).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
