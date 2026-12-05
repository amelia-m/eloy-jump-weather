import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ADDRESSES, appAt, cardOf, textOf } from './support/appAt';

/* The app built for Skydive Arizona's config (src/config/dz/sdaz.json):
 * that its place, its stations and its links reach the pages since the
 * move of 2026-12-02 (docs/dz-values-move-2026-12-02.md), and that the
 * parts it leaves out (an identifier, a GPS point, an address) print as
 * the plan says and never as LSPC's.
 *
 * Not the contract's "no LSPC word on any page" test, which cannot pass
 * yet: the wind tiers, the facts, the wording and the research pages are
 * still LSPC's on every build, and the fixtures are one Nebraska
 * station's. This file holds only what has moved. */

// The config, and the preview mark a build for it carries: any config but
// LSPC's is a preview (src/config/dz/load.ts), so the pages below are
// headed by the preview line as that build's would be.
vi.mock('../src/config/dz', async (original) =>
  (await import('./support/dzMock')).mockedDz(await original<typeof import('../src/config/dz')>(), (await import('../src/config/dz/sdaz.json')).default),
);

describe('every page, built for Skydive Arizona’s config', () => {
  it.each(ADDRESSES)('$name renders, and prints no value that is not there', async ({ hash, pathname }) => {
    const html = await appAt(hash, pathname);
    expect(html).toMatch(/<h1>[^<]+<\/h1>/);
    expect(html).not.toMatch(/undefined|NaN|\[object Object\]/);
  });
});

describe('the place', () => {
  it('heads the page with its name and town, no identifier, and its own station', async () => {
    const text = textOf(await appAt('', '/'));
    expect(text).toContain('Skydive Arizona · Eloy, AZ · obs from KP08');
    expect(text).not.toContain('Weeping Water');
    expect(text).not.toContain('(NE69) ·');
  });

  it('reads its forecasts at its own point, in its own zone', async () => {
    const { SITE } = await import('../src/config/site');
    expect(SITE.dz).toEqual({ name: 'Skydive Arizona', town: 'Eloy, AZ', lat: 32.80482, lon: -111.57939, elevationFt: 1508, isLandingArea: false });
    expect(SITE.timeZone).toBe('America/Phoenix');
    expect(await appAt('', '/')).toContain('https://forecast.weather.gov/MapClick.php?lat=32.80482&amp;lon=-111.57939');
  });

  it('claims nothing about the field in the Chart Supplement link’s note, and opens its own station’s entry', async () => {
    const html = await appAt('#pilots', '/');
    expect(textOf(html)).toContain('The entry for KP08, where this page’s observations are from.');
    expect(html).toMatch(/&amp;ident=KP08"/);
    expect(html).not.toContain('private-use');
  });
});

describe('the stations', () => {
  it('names its reporting station on both feeds, its TAF chain and its radar', async () => {
    const { SITE, NEARBY_METAR_STATIONS, NEARBY_METAR_NETWORK } = await import('../src/config/site');
    expect(SITE.metarStation).toMatchObject({ id: 'KP08', iemId: 'P08', iemNetwork: 'AZ_ASOS', nwsId: 'KP08', reportIntervalMin: 20 });
    expect(SITE.tafStations.map((s) => s.id)).toEqual(['KIWA', 'KPHX', 'KSDL']);
    expect(SITE.radarSite?.id).toBe('KIWA');
    expect(NEARBY_METAR_STATIONS.map((s) => s.id)).toEqual(['KP08', 'KCGZ']);
    expect(NEARBY_METAR_NETWORK).toBe('AZ_ASOS');
  });

  it('says where the observation is from, with the distance worked from its two points', async () => {
    const html = await appAt('', '/');
    const text = textOf(html);
    expect(text).toContain('Observed at KP08 (13 mi NE of the DZ)');
    expect(text).toContain('Observations are from KP08, about 13 mi NE, not at the drop zone');
    expect(html).toContain('IEM observation · P08');
    expect(html).toContain('station=P08&amp;network=AZ_ASOS');
    expect(html).toContain('NWS observation · KP08');
    expect(textOf(cardOf(html, 'Data health'))).toContain('METAR (KP08)');
    expect(html).not.toContain('KPMV.html');
  });

  it('draws its own radar’s loop and names its own TAF station', async () => {
    const jumpers = await appAt('', '/');
    const radar = cardOf(jumpers, 'Radar');
    expect(radar).toContain('https://radar.weather.gov/ridge/standard/KIWA_loop.gif');
    expect(textOf(radar)).toContain('Phoenix (KIWA) WSR-88D.');
    // No loop, link or label of LSPC's radar. Its identifier alone is on
    // the card since 2026-12-02, in the line that says which radars' images
    // the ring's place was measured on (it was not measured on KIWA's), so
    // this holds each place a radar is used and not the bare word.
    expect(radar).not.toContain('KOAX_loop');
    expect(radar).not.toContain('station/KOAX');
    expect(radar).not.toContain('NWS radar · KOAX');
    expect(textOf(radar)).not.toContain('(KOAX)');
    const taf = textOf(cardOf(await appAt('#pilots', '/'), 'TAF (forecast)'));
    expect(taf).toContain('Terminal Aerodrome Forecast for Phoenix-Mesa Gateway Airport (KIWA)');
    expect(taf).not.toContain('Offutt');
  });

  it('has a measured interval, so Data health does not say it is unknown', async () => {
    const { REPORT_INTERVAL_UNKNOWN } = await import('../src/domain/reportAge');
    expect(await appAt('', '/')).not.toContain(REPORT_INTERVAL_UNKNOWN);
  });
});

describe('the jump-run image, for a reference point that is not a landing area and no GPS point', () => {
  it('draws neither the cross nor a ring, and says what the centre is and what is not drawn', async () => {
    const { JumpRunMap } = await import('../src/components/JumpRunMap');
    const html = renderToStaticMarkup(createElement(JumpRunMap, { trackDeg: 270 }));
    expect(html).not.toContain('jumprun-pin');
    // No ring: nobody lands at the point the forecasts are read at.
    expect(html).not.toContain('jumprun-dz');
    const text = textOf(html);
    expect(text).toContain('The line is drawn through the centre of the image: this page’s reference point, where its forecasts are read, which is not a landing area.');
    expect(text).toContain('The landing areas are not drawn.');
    expect(text).toContain('This page holds no GPS point for a jump run.');
    expect(text).toContain('Ticks: every 0.1 nautical mile from the centre of the image.');
    expect(text).not.toContain('Orange ring');
    expect(text).not.toContain('Blue cross');
    expect(html).toContain('with a line through this page’s reference point on a bearing of 270° W');
  });

  it('labels the offset box from the reference point, and centres the image on it', async () => {
    const { JumpRunMap } = await import('../src/components/JumpRunMap');
    const { tilesAround } = await import('../src/domain/slippyTiles');
    const { DZ_IMAGERY_TILES } = await import('../src/config/sources');
    const html = renderToStaticMarkup(createElement(JumpRunMap, { trackDeg: 270 }));
    expect(textOf(html)).toContain('Offset from this page’s reference point (nautical miles)');
    const centre = tilesAround(32.80482, -111.57939, 14, 360, 140).find((t) => t.left <= 0 && t.left > -256 && t.top <= 0 && t.top > -256)!;
    expect(html).toContain(`src="${DZ_IMAGERY_TILES.url(centre.z, centre.y, centre.x)}"`);
  });
});

describe('the links and the addresses', () => {
  it('lists every link the config gives under "At the DZ", in the config’s order, and none of LSPC’s', async () => {
    const { DZ_LINKS } = await import('../src/config/dzLinks');
    const sdaz = (await import('../src/config/dz/sdaz.json')).default;
    expect(DZ_LINKS.map((l) => l.url)).toEqual(sdaz.links.map((l) => l.url));
    expect(DZ_LINKS[0]).toMatchObject({ label: 'Facilities', url: 'https://www.skydiveaz.com/facilities/' });
    // The config's `source`, `date` and `note` stay in the file; `show` becomes `onDashboard`.
    expect(DZ_LINKS.every((l) => Object.keys(l).every((k) => ['label', 'url', 'about', 'onDashboard'].includes(k)))).toBe(true);
    const about = await appAt('#about', '/');
    const card = cardOf(about, 'At the DZ');
    expect(card).toContain('href="https://arizona.reservations.dizio.app/loadcall"');
    expect(textOf(card)).toContain('Live Manifest');
    expect(about).not.toContain('skydivelspc');
    expect(about).not.toContain('burble');
  });

  it('puts Live Manifest under the dashboard’s header on every tab, and leaves the other links on About', async () => {
    // The maintainer, 2026-12-05: "manifest should be readily available on
    // main page", the waiver and the rest on the other page.
    for (const hash of ['', '#pilots', '#canopy']) {
      const head = (await appAt(hash, '/')).split('</header>')[0];
      expect(head, hash || 'jumpers').toContain('href="https://arizona.reservations.dizio.app/loadcall" target="_blank" rel="noopener noreferrer" class="dz-quick-link">Live Manifest');
      expect(head.match(/class="dz-quick-link"/g)).toHaveLength(1);
    }
    const dashboard = await appAt('', '/');
    expect(dashboard).not.toContain('Online waiver');
    expect(cardOf(await appAt('#about', '/'), 'At the DZ')).toContain('Online waiver');
  });

  it('has its own address, so the footer offers the Share page and it draws this site’s code, never LSPC’s', async () => {
    // Before 2026-12-05 the config gave no address, and the footer had no
    // Share link (the maintainer, that day: "There's no share this site
    // button at the bottom of the page").
    const { SITE_URL } = await import('../src/config/site');
    expect(SITE_URL).toBe('https://amelia-m.github.io/eloy-jump-weather/');
    const dashboard = await appAt('', '/');
    expect(dashboard).toContain('href="#share">Share this site</a>');
    const html = await appAt('#share', '/');
    expect(html).toContain('share-qr');
    expect(html).toContain('href="https://amelia-m.github.io/eloy-jump-weather/"');
    expect(html).not.toContain('lspc-weather');
    // It counts nothing, so it says nothing of a count.
    expect(textOf(html)).not.toContain('count how many visits');
    const { SHARE_QR_ROWS } = await import('../src/config/share');
    const { qrRows } = await import('../scripts/qrRows');
    expect(SHARE_QR_ROWS).toEqual(qrRows('https://amelia-m.github.io/eloy-jump-weather/?ref=qr', 'M'));
    // No count address in this config, so no view is counted.
    const { PAGE_COUNT_HOST } = await import('../src/config/pageCount');
    expect(PAGE_COUNT_HOST).toBeNull();
  });
});

describe('what was measured at LSPC’s station or on LSPC’s radar, on Skydive Arizona’s pages', () => {
  it('says in view that the ring’s place was not checked on this radar’s image, and on which radars it was measured', async () => {
    const { RADAR_GEOREF_MEASURED_HERE, DZ_ON_RADAR_IMAGE } = await import('../src/config/site');
    expect(DZ_ON_RADAR_IMAGE).not.toBeNull();
    expect(RADAR_GEOREF_MEASURED_HERE).toBe(false);
    const radar = cardOf(await appAt('', '/'), 'Radar');
    const sentence = 'The ring’s place has not been checked on this radar’s image: where the image sits on the ground was measured on KOAX, KUEX and KDMX’s, and is taken to be the same here.';
    expect(textOf(radar)).toContain(sentence);
    // In view: before the fold, not inside it.
    const fold = radar.indexOf('<details');
    expect(fold).toBeGreaterThan(-1);
    expect(textOf(radar.slice(0, fold))).toContain(sentence);
    // And the fold no longer says, bare, that it "was measured".
    expect(textOf(radar.slice(fold))).toContain('it was measured against county boundaries, on the images of KOAX, KUEX and KDMX.');
  });

  it('does not ask the relay for the NBM’s bulletins, which are KPMV’s, and Data health has no row for them', async () => {
    const { FETCHED_SOURCES, NBM_IS_FETCHED, TAF_IS_FETCHED } = await import('../src/hooks/siteSources');
    expect(NBM_IS_FETCHED).toBe(false);
    expect(TAF_IS_FETCHED).toBe(true);
    expect(FETCHED_SOURCES).toEqual(['metar', 'nws', 'windsAloft', 'taf', 'daily']);
    const health = textOf(cardOf(await appAt('', '/'), 'Data health'));
    expect(health).toContain('METAR (KP08)');
    expect(health).not.toContain('NBM');
  });

  it('quotes no cloud-cover comparison beside KP08’s name, and says the page holds none', async () => {
    const { CLOUD_COVER_COMPARED_HERE } = await import('../src/config/site');
    expect(CLOUD_COVER_COMPARED_HERE).toBe(false);
    const { CeilingSkyPanel } = await import('../src/components/CeilingSkyPanel');
    const NOW = Date.UTC(2026, 10, 18, 20);
    const hourly = [0, 1, 2].map((i) => ({ time: NOW + i * 3_600_000, skyCoverPct: 55, ceilingFtAgl: 4500, ceilingForecast: true, precipProbPct: 0 }));
    const omClouds = [{ time: NOW, totalPct: 40, lowPct: 10, midPct: 30, highPct: 5 }];
    const text = textOf(renderToStaticMarkup(createElement(CeilingSkyPanel, { current: null, hourly, omClouds, now: NOW } as never)));
    expect(text).toContain('This page holds no comparison of the NWS and Open-Meteo cloud cover with KP08’s reports.');
    expect(text).not.toContain('compared with KP08');
    expect(text).not.toContain('On hours it reported a ceiling');
    expect(text).not.toContain('KP08 is about');
  });

  it('prints no forecast-gust figures, and says the page holds no comparison with KP08’s reports', async () => {
    const { FORECAST_GUST_COMPARED_HERE } = await import('../src/config/forecastGustNote');
    expect(FORECAST_GUST_COMPARED_HERE).toBe(false);
    const wind = textOf(cardOf(await appAt('', '/'), 'Wind'));
    expect(wind).toContain('The Forecast flag reads the NWS forecast gust for the drop zone. This page holds no comparison of that gust with KP08’s reports.');
    expect(wind).not.toContain('62.9%');
    expect(wind).not.toContain('KPMV');
  });

  it('names Arizona’s station and state where Nebraska’s were typed: the TAF card, the NOTAM note, the nearby credit, usairnet', async () => {
    const pilots = await appAt('#pilots', '/');
    const taf = textOf(cardOf(pilots, 'TAF (forecast)'));
    expect(taf).toContain('Terminal Aerodrome Forecast for Phoenix-Mesa Gateway Airport (KIWA); this page reads no TAF for KP08. Regional guidance, not field-specific to the drop zone.');
    expect(taf).not.toContain('KPMV');
    expect(taf).not.toContain('NE69');
    expect(textOf(pilots)).toContain('NOTAMs for KP08 and the airports around the drop zone.');
    const nearby = cardOf(pilots, 'Nearby METARs');
    expect(nearby).toContain('IEM observations · Arizona ASOS');
    expect(nearby).toContain('network=AZ_ASOS');
    expect(nearby).not.toContain('Nebraska');
    const { USAIRNET_SOURCE } = await import('../src/config/sources');
    expect(USAIRNET_SOURCE).toEqual({ label: 'usairnet · KP08', url: 'https://www.usairnet.com/cgi-bin/launch/code.cgi?state=AZ&sta=KP08' });
    expect(textOf(cardOf(await appAt('', '/'), 'Ceiling &amp; sky'))).toContain('usairnet KP08 page');
  });

  it('does not call the research pages’ station its own', async () => {
    const { WindErrorsPage } = await import('../src/components/WindErrorsPage');
    // The page itself, as another build would draw it were the page named in
    // the config: since 2026-12-04 the route opens the dashboard instead.
    const windErrors = textOf(renderToStaticMarkup(createElement(WindErrorsPage, { data: null, state: 'loading' })));
    expect(windErrors).not.toContain('The reports are KP08');
    expect(windErrors).toContain('not for this page’s station (KP08)');
    const { ParityPage } = await import('../src/components/ParityPage');
    const { summarizeParity } = await import('../src/domain/paritySummary');
    const summary = summarizeParity(
      // Version 3: the sun rows are counted from it.
      [{ kind: 'usairnet', at: '2026-10-05T01:00:05Z', v: 3, sameReport: true, fields: [{ name: 'sunrise (min past midnight)', same: false, delta: 1 }] }] as never,
      Date.parse('2026-10-06T12:00:00Z'),
      'America/Chicago',
    );
    const parity = textOf(renderToStaticMarkup(createElement(ParityPage, { summary, state: 'ready' })));
    expect(parity).toContain("usairnet's times are for the station the comparison was run at");
    expect(parity).not.toContain('times are for KP08');
  });

  it('says of the ground the winds table counts from only what the config holds', async () => {
    const text = textOf(await appAt('#winds-method', '/'));
    expect(text).toContain('The card counts altitudes from the elevation this page holds for its reference point, 1,508 ft.');
    expect(text).not.toContain('published elevation');
    expect(text).not.toContain('a few feet from the field’s figure');
  });
});
