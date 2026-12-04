import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ADDRESSES, appAt, cardOf, textOf } from './support/appAt';

/* The app built for the blank config (src/config/dz/blank.json): the
 * required fields and nothing else. What the place, the stations and the
 * links print where a config leaves each optional part out, since the move
 * of 2026-12-02 (docs/dz-values-move-2026-12-02.md): no page throws, no
 * card prints a value that is not there, and none falls silent where
 * silence would read as an all-clear.
 *
 * Everything else on these pages is still LSPC's (its wind tiers, its
 * canopy list, its wording): those rows of the contract have not moved,
 * and this file asserts nothing about them. */

// The config, and the preview mark a build for it carries: any config but
// LSPC's is a preview (src/config/dz/load.ts), so the pages below are
// headed by the preview line as that build's would be.
vi.mock('../src/config/dz', async (original) =>
  (await import('./support/dzMock')).mockedDz(await original<typeof import('../src/config/dz')>(), (await import('../src/config/dz/blank.json')).default),
);

describe('every page, built for a config with only the required fields', () => {
  it.each(ADDRESSES)('$name renders, and prints no value that is not there', async ({ hash, pathname }) => {
    const html = await appAt(hash, pathname);
    // The page's own heading, so an empty or crashed render is not a pass.
    expect(html).toMatch(/<h1>[^<]+<\/h1>/);
    // A missing value read without a guard prints as one of these, in a
    // sentence or inside a link's address.
    expect(html).not.toMatch(/undefined|NaN|\[object Object\]/);
  });
});

describe('the place, with no identifier and no town', () => {
  it('heads the page with the name alone, then the station', async () => {
    expect(textOf(await appAt('', '/'))).toContain('Sample Drop Zone · obs from KPMV');
  });

  it('ends the Sectional card’s subtitle at the chart’s name', async () => {
    const card = cardOf(await appAt('#pilots', '/'), 'Sectional chart');
    expect(textOf(card)).toContain('FAA VFR sectional');
    expect(textOf(card)).not.toMatch(/FAA VFR sectional ·/);
  });

  it('claims nothing about the field in the Chart Supplement link’s note', async () => {
    const text = textOf(await appAt('#pilots', '/'));
    expect(text).toContain('The entry for KPMV, where this page’s observations are from.');
    expect(text).not.toContain('private-use');
  });
});

describe('the stations, with one feed, no measured interval, no TAF chain, no radar and no nearby list', () => {
  it('builds SITE with each of those parts absent, not empty-stringed', async () => {
    const { SITE, NEARBY_METAR_STATIONS, NEARBY_METAR_NETWORK, DZ_ON_RADAR_IMAGE } = await import('../src/config/site');
    expect(SITE.metarStation).toEqual({
      id: 'KPMV',
      nwsId: 'KPMV',
      name: 'Plattsmouth Municipal / Douglas V Duey Field',
      lat: 40.9502,
      lon: -95.9179,
      elevationFt: 1204,
    });
    expect(SITE.tafStations).toEqual([]);
    expect('radarSite' in SITE).toBe(false);
    expect('gpsPin' in SITE).toBe(false);
    expect(SITE.dz).toEqual({ name: 'Sample Drop Zone', lat: 40.8703, lon: -96.1085, elevationFt: 1182, isLandingArea: true });
    expect(NEARBY_METAR_STATIONS).toEqual([]);
    expect(NEARBY_METAR_NETWORK).toBeUndefined();
    expect(DZ_ON_RADAR_IMAGE).toBeNull();
  });

  it('names the one feed the station has on the cards’ Data lines, and never IEM', async () => {
    const html = await appAt('', '/');
    expect(html).toContain('NWS observation · KPMV');
    expect(html).not.toContain('IEM observation');
  });

  it('says on Data health that the page cannot tell when a report is overdue, in view', async () => {
    const { REPORT_INTERVAL_UNKNOWN } = await import('../src/domain/reportAge');
    const card = cardOf(await appAt('', '/'), 'Data health');
    expect(textOf(card)).toContain(REPORT_INTERVAL_UNKNOWN);
    // In view: not inside the card's one fold.
    const fold = card.indexOf('<details');
    expect(fold === -1 || card.indexOf('is not known here') < fold).toBe(true);
  });

  it('says the same above the flags, on the standard page and on the trial’s closed bar', async () => {
    const { REPORT_INTERVAL_UNKNOWN } = await import('../src/domain/reportAge');
    const list = (await appAt('', '/')).split('class="panel advisory-panel')[1] ?? '';
    expect(list.slice(0, list.indexOf('</section>'))).toContain(`<p class="advisory-overdue">${REPORT_INTERVAL_UNKNOWN}</p>`);
    // The trial's Sky page: no Data health card, and the bar closed.
    const sky = await appAt('#sky', '/beta/');
    expect(sky).not.toContain('>Data health</h2>');
    const from = sky.indexOf('class="flag-bar-closed"');
    expect(from).toBeGreaterThan(-1);
    const closed = sky.slice(from, sky.indexOf('</summary>', from));
    expect(closed).toContain(`<span class="flag-bar-note">${REPORT_INTERVAL_UNKNOWN}</span>`);
  });

  it('prints no "overdue" line on the Surface wind card for a report a week old', async () => {
    const { SurfaceWindPanel } = await import('../src/components/SurfaceWindPanel');
    const { resolveThresholds } = await import('../src/config/thresholds');
    const { normalizeMetar } = await import('../src/domain/normalize');
    const { METAR_FIXTURE } = await import('../src/api/fixtures/metar');
    const current = normalizeMetar(METAR_FIXTURE[0])!;
    const html = renderToStaticMarkup(
      createElement(SurfaceWindPanel, {
        current,
        thresholds: resolveThresholds('student'),
        label: 'Student',
        unit: 'kt',
        onUnitChange: () => {},
        now: current.observedAt + 7 * 24 * 3_600_000,
      }),
    );
    expect(html).not.toContain('wind-overdue');
    // The report's age still prints: a fact that needs no interval.
    expect(textOf(html)).toContain('7 days ago');
  });

  it('keeps the TAF card and says no station is set, with no row for it on Data health', async () => {
    const html = await appAt('#pilots', '/');
    expect(textOf(cardOf(html, 'TAF (forecast)'))).toBe('TAF (forecast) not set No TAF station is set for this drop zone.');
    const health = textOf(cardOf(html, 'Data health'));
    expect(health).toContain('METAR (KPMV)');
    expect(health).not.toContain('TAF');
  });

  it('keeps the Radar card and says no radar is set, asking radar.weather.gov for nothing', async () => {
    const card = cardOf(await appAt('', '/'), 'Radar');
    expect(textOf(card)).toBe('Radar not set No radar site is set for this drop zone.');
    expect(card).not.toContain('<img');
  });

  it('keeps the Nearby METARs card and says no stations are set, with no link that asks for none', async () => {
    const html = await appAt('#pilots', '/');
    expect(textOf(cardOf(html, 'Nearby METARs'))).toBe('Nearby METARs not set No nearby stations are set for this drop zone.');
    expect(html).not.toContain('Nearby METARs (aviationweather.gov)');
  });
});

describe('the jump-run image, with no GPS point', () => {
  it('draws no cross, keeps the ring on the one point, and says the page holds no GPS point', async () => {
    const { JumpRunMap } = await import('../src/components/JumpRunMap');
    const html = renderToStaticMarkup(createElement(JumpRunMap, { trackDeg: 270 }));
    expect(html).not.toContain('jumprun-pin');
    // The ring at the centre: the reference point is the landing area.
    expect(html).toContain('<circle class="jumprun-dz" r="7" cx="0.0" cy="0.0"');
    const text = textOf(html);
    expect(text).toContain('Orange ring: the landing area, the one point this page holds for the drop zone; the line is drawn through it.');
    expect(text).toContain('This page holds no GPS point for a jump run.');
    expect(text).toContain('Ticks: every 0.1 nautical mile from the ring.');
    expect(text).not.toContain('Blue cross');
    expect(text).not.toContain('believes');
  });

  it('labels the offset box, and an offset’s point, from the landing area', async () => {
    const { JumpRunMap } = await import('../src/components/JumpRunMap');
    const html = renderToStaticMarkup(createElement(JumpRunMap, { trackDeg: 270, initialOffset: { tenths: 3, towardDeg: 0 } }));
    const text = textOf(html);
    expect(text).toContain('Offset from the landing area (nautical miles)');
    expect(text).toContain('Diamond: a point 0.3 nm north of the landing area.');
    expect(html).not.toContain('GPS point (nautical miles)');
  });
});

describe('the links and the addresses, with none given', () => {
  it('draws no "At the DZ" card', async () => {
    expect(await appAt('#about', '/')).not.toContain('At the DZ');
  });

  it('lists neither the Share page nor the source among the pages, and keeps the rest', async () => {
    const { SITE_PAGES } = await import('../src/components/sitePages');
    const hrefs = SITE_PAGES.map((p) => p.href);
    expect(hrefs).not.toContain('#share');
    expect(SITE_PAGES.some((p) => p.label === 'Source on GitHub')).toBe(false);
    expect(hrefs).toContain('#citations');
    expect(hrefs).toContain('#winds-method');
  });

  it('says on the Share page that the address is not set, and draws no code', async () => {
    const html = await appAt('#share', '/');
    expect(textOf(html)).toContain('This site’s address is not set, so there is no code or link to share.');
    expect(html).not.toContain('share-qr');
    expect(html).not.toContain('amelia-m');
  });

  it('offers no Share link at the foot of a page', async () => {
    const html = await appAt('#winds-method', '/');
    expect(html).toContain('Back to the dashboard');
    expect(html).not.toContain('href="#share"');
  });

  it('counts page views on no host', async () => {
    const { PAGE_COUNT_HOST } = await import('../src/config/pageCount');
    expect(PAGE_COUNT_HOST).toBeNull();
  });

  it('offers copying on the citations page, and no issue to a repository it does not have', async () => {
    const html = await appAt('#citations', '/');
    expect(html).not.toContain('Send as a GitHub issue');
    expect(textOf(html)).toContain('This site’s repository is not set, so the answers cannot be sent as an issue');
    expect(html).toContain('Copy answers');
    expect(html).not.toContain('/issues/new');
  });

  it('keeps the words of a write-up’s link and draws no address for it', async () => {
    const { repoDoc } = await import('../src/config/site');
    expect(repoDoc('docs/any.md')).toBeUndefined();
    // Nor any link the two typed write-up addresses fell back to: the
    // forecast-gust note's and the club citation's.
    const { FORECAST_GUST_NOTE } = await import('../src/config/forecastGustNote');
    expect(FORECAST_GUST_NOTE.url).toBeUndefined();
    const { CITATIONS } = await import('../src/config/thresholds');
    expect(CITATIONS.lspcWaiver.url).toBe('');
    const html = await appAt('#winds-method', '/');
    expect(html).not.toContain('/blob/main/');
  });
});

describe('a station one feed serves, and no TAF chain, where the page decides what to ask and how to say it', () => {
  it('names the one feed on Data health’s chip, never amber for want of the other', async () => {
    const { HAS_BOTH_FEEDS } = await import('../src/config/site');
    const { siteFeedNames, siteObservationFeed, siteProvenance } = await import('../src/hooks/siteSources');
    expect(HAS_BOTH_FEEDS).toBe(false);
    const { normalizeNwsObservation } = await import('../src/domain/normalize');
    const { OBSERVATION_FIXTURE } = await import('../src/api/fixtures/observation');
    const current = { ...normalizeNwsObservation(OBSERVATION_FIXTURE, 'KPMV')!, source: 'nws' as const };
    // The other feed's report "missing": for a station with both feeds
    // that reads "NWS · IEM had no report", amber. Here no IEM is asked.
    expect(siteObservationFeed(current, null)).toEqual({ detail: 'NWS', fallback: false });
    const chip = siteProvenance({ current, currentOtherObservedAt: null, hourly: [], daily: [], windsAloft: [], sun: null, densityAltitude: null, taf: null }).metar;
    expect(chip?.detail.startsWith('NWS · sky')).toBe(true);
    expect(chip?.detail).not.toContain('IEM');
    expect(siteFeedNames()).toBe('NWS');
  });

  it('asks for no TAF, so Data health has no row for one and a refresh does not wait on one', async () => {
    const { FETCHED_SOURCES, NBM_IS_FETCHED, TAF_IS_FETCHED } = await import('../src/hooks/siteSources');
    expect(TAF_IS_FETCHED).toBe(false);
    expect(FETCHED_SOURCES).not.toContain('taf');
    // The sample's station is the one the relay's bulletins are for, so
    // those rows stay (under fixtures, which stand in for the relay).
    expect(NBM_IS_FETCHED).toBe(true);
    expect(FETCHED_SOURCES).toEqual(['metar', 'nws', 'windsAloft', 'daily', 'nbm', 'nbs']);
  });

  it('draws no usairnet link, having no state to ask usairnet for', async () => {
    const { USAIRNET_SOURCE } = await import('../src/config/sources');
    expect(USAIRNET_SOURCE).toBeUndefined();
    const sky = cardOf(await appAt('', '/'), 'Ceiling &amp; sky');
    expect(sky).toContain('Stats for nerds');
    expect(sky).not.toContain('usairnet');
  });
});
