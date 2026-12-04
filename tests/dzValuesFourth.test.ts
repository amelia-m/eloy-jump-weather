import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ADDRESSES, appAt, cardOf, textOf } from './support/appAt';
import { previewLine } from '../src/config/dz/preview';
import type { CurrentConditions, SourceStatus, TafForecast, WeatherSnapshot } from '../src/domain/types';

/* The app built for a fourth, test-only config (tests/fixtures/dz/fourth.json):
 * a made-up drop zone in which every part the first move made optional is
 * present and is not LSPC's. A GPS point from a named source, landing
 * areas apart from the reference point, an address and a count address of
 * its own, a repository on another forge with a slash at its end, a
 * reporting station on the field that one feed serves, a TAF chain the
 * relay serves none of, and a radar whose image does not hold the field.
 *
 * No shipped config had any of these until 2026-12-02, which is why three
 * reviews of that day found faults nothing had shown: LSPC's QR code under
 * another address, readers counted into LSPC's counter, LSPC's attribution
 * on another drop zone's GPS point, "0 mi N ... not at the drop zone" for a
 * station on the field, a loop with no ring and no word why, and broken
 * links under GitHub's words. Each has its test here. */

vi.mock('../src/config/dz', async (original) =>
  (await import('./support/dzMock')).mockedDz(await original<typeof import('../src/config/dz')>(), (await import('./fixtures/dz/fourth.json')).default),
);

const NAME = 'Fourth Field Skydiving';
const idle: SourceStatus = { ok: true, fetchedAt: null, stale: false, error: null, pending: false };

describe('every page of a preview build', () => {
  it.each(ADDRESSES)('$name renders, prints no value that is not there, and carries the preview line before any weather', async ({ hash, pathname }) => {
    const html = await appAt(hash, pathname);
    expect(html).toMatch(/<h1>[^<]+<\/h1>/);
    expect(html).not.toMatch(/undefined|NaN|\[object Object\]/);
    const text = previewLine(NAME);
    expect(html.split(text)).toHaveLength(2);
    if (html.includes('class="build-notices"')) {
      // The dashboard, in both layouts: in the banner, under the statement
      // (the maintainer, 2026-12-04), before the flags and every card.
      const line = `<div class="build-notices" data-dz-preview=""><p>${text}</p></div>`;
      expect(html.split(line)).toHaveLength(2);
      const at = html.indexOf(line);
      expect(at).toBeGreaterThan(html.indexOf('class="disclaimer'));
      for (const later of ['<section', 'class="flag-bar']) {
        if (html.includes(later)) expect(at).toBeLessThan(html.indexOf(later));
      }
      expect(html.slice(html.indexOf('class="disclaimer'), at)).not.toContain('<details');
      return;
    }
    // A page behind the dashboard: the line, once, before anything else.
    const line = `<p class="disclaimer" style="border-left-color:var(--border);margin-bottom:0">${text}</p>`;
    expect(html.split(line)).toHaveLength(2);
    expect(html.indexOf(line)).toBeLessThan(html.indexOf('<h1>'));
    expect(html.indexOf(line)).toBeLessThan(html.indexOf('class="app-head"'));
    expect(html.slice(0, html.indexOf(line))).toMatch(/^<div class="app( has-section-bar)?" style="padding-bottom:0" data-dz-preview="">$/);
  });

  it('carries the line in the banner on every dashboard page, and heads the pages behind it', async () => {
    const inBanner = async (hash: string, path: string) => (await appAt(hash, path)).includes('class="build-notices"');
    for (const [hash, path] of [['', '/'], ['#pilots', '/'], ['#canopy', '/'], ['', '/beta/'], ['#more', '/beta/']]) {
      expect(await inBanner(hash, path), `${path}${hash}`).toBe(true);
    }
    for (const hash of ['#about', '#citations', '#share']) expect(await inBanner(hash, '/'), hash).toBe(false);
  });

  it('names the drop zone the build is for and says parts of the page still describe LSPC', () => {
    expect(previewLine(NAME)).toBe(
      'This is a preview of the page for jumping at Fourth Field Skydiving: its wind limits, dated facts and wording have not all been entered yet, so parts of this page still describe another drop zone, the Lincoln Sport Parachute Club (LSPC).',
    );
  });

  it('heads a page behind the dashboard at the page’s own width', async () => {
    expect(await appAt('#about', '/')).toMatch(/^<div class="app" style="padding-bottom:0" data-dz-preview="">/);
  });

  it('heads the crash screen too', async () => {
    const { ErrorBoundary } = await import('../src/components/ErrorBoundary');
    const boundary = new ErrorBoundary({ children: null });
    boundary.state = { error: new Error('made to fail') };
    const html = renderToStaticMarkup(boundary.render() as JSX.Element);
    expect(html).toContain('Something went wrong');
    expect(html.indexOf(previewLine(NAME))).toBeGreaterThan(-1);
    expect(html.indexOf(previewLine(NAME))).toBeLessThan(html.indexOf('Something went wrong'));
    // And its aviation-weather link is this build's first TAF station's,
    // not Offutt's.
    expect(html).toContain('href="https://aviationweather.gov/data/taf/?id=KZZT"');
    expect(html).not.toContain('KOFF');
  });
});

describe('the jump-run image, with a GPS point and landing areas apart from the reference point', () => {
  it('attributes the GPS point to the config’s own source, date and caveat, and never to LSPC’s', async () => {
    const { JumpRunMap } = await import('../src/components/JumpRunMap');
    const html = renderToStaticMarkup(createElement(JumpRunMap, { trackDeg: 270 }));
    const text = textOf(html);
    expect(text).toContain('Blue cross: the drop zone’s GPS point, as the chief pilot of Fourth Field believes it (2026-11-06; read off one aircraft’s GPS).');
    expect(text).not.toContain('the maintainer');
    expect(text).not.toContain('2026-11-24');
    expect(text).not.toContain('pilot’s GPS');
  });

  it('draws the cross and no ring, and says the landing areas are not drawn', async () => {
    const { JumpRunMap } = await import('../src/components/JumpRunMap');
    const html = renderToStaticMarkup(createElement(JumpRunMap, { trackDeg: 270 }));
    expect(html).toContain('jumprun-pin');
    expect(html).not.toContain('jumprun-dz');
    const text = textOf(html);
    expect(text).toContain('The landing areas are not drawn.');
    expect(text).not.toContain('Orange ring');
  });

  it('leaves the caveat’s place empty for a point given without one', async () => {
    const { siteFrom } = await import('../src/config/site');
    const { parseDzConfig } = await import('../src/config/dz/shape');
    const json = JSON.parse(JSON.stringify((await import('./fixtures/dz/fourth.json')).default)) as { site: { gpsPoint: { caveat?: string } } };
    delete json.site.gpsPoint.caveat;
    expect(siteFrom(parseDzConfig(json)).gpsPin).toEqual({ lat: 39.497, lon: -104.802, source: 'the chief pilot of Fourth Field', date: '2026-11-06' });
  });
});

describe('a reporting station on the field', () => {
  it('is said to be at the field on the banner, with no distance, bearing or "not at the drop zone"', async () => {
    const text = textOf(await appAt('', '/'));
    expect(text).toContain('Observations are from KZZV, at the drop zone; forecasts and winds are gridded to the drop zone.');
    expect(text).not.toContain('0 mi');
    expect(text).not.toContain('not at the drop zone');
  });

  it('is said to be at the field on the Wind card', async () => {
    const text = textOf(cardOf(await appAt('', '/'), 'Wind'));
    expect(text).toContain('Observed at KZZV (at the drop zone)');
    expect(text).not.toMatch(/\d mi [A-Z]+ of the DZ/);
  });

  it('is said to be at the field under the station’s name and above the winds-aloft table', async () => {
    const { MetarPanel } = await import('../src/components/MetarPanel');
    const { WindsAloftPanel } = await import('../src/components/WindsAloftPanel');
    const { SurfaceWindObserved } = await import('../src/components/SurfaceWindPanel');
    const { resolveThresholds } = await import('../src/config/thresholds');
    const current: CurrentConditions = {
      station: 'KZZV',
      observedAt: Date.parse('2026-11-06T18:00:00Z'),
      raw: 'KZZV 061800Z AUTO 27008KT 10SM CLR 12/01 A3012',
      wind: { directionDeg: 270, speedKt: 8, gustKt: null },
      visibilitySm: 10,
      skyLayers: [{ cover: 'CLR', baseFtAgl: null }],
      ceilingFtAgl: null,
      tempC: 12,
      dewpointC: 1,
      altimeterInHg: 30.12,
      wxString: null,
    };
    const metar = textOf(renderToStaticMarkup(createElement(MetarPanel, { current, unit: 'kt', onUnitChange: () => {}, tempUnit: 'F', onTempUnitChange: () => {} })));
    expect(metar).toContain('Fourth Field Automated Station · at the drop zone');
    expect(metar).not.toContain('0 mi');
    const levels = [0, 1000, 2000].map((altitudeFtAgl) => ({ altitudeFtAgl, altitudeFtMsl: altitudeFtAgl + 1000, directionDeg: 270, speedKt: 10, tempC: 5 }));
    const aloft = textOf(
      renderToStaticMarkup(
        createElement(WindsAloftPanel, {
          levels,
          source: 'open-meteo',
          validity: null,
          unit: 'kt',
          tempUnit: 'F',
          onUnitChange: () => {},
          surface: createElement(SurfaceWindObserved, { current, thresholds: resolveThresholds('licensed'), label: 'Licensed', unit: 'kt' }),
        }),
      ),
    );
    expect(aloft).toContain('Observed at KZZV (at the drop zone)');
  });

  it('by the sentence’s own rule: a distance that rounds to no miles, whatever the bearing', async () => {
    const { atTheField, stationSentence, stationWhere } = await import('../src/config/site');
    const near = { distanceMi: 0.49, bearingDeg: 200, compass: 'SSW' };
    const far = { distanceMi: 0.5, bearingDeg: 200, compass: 'SSW' };
    expect(atTheField(near)).toBe(true);
    expect(atTheField(far)).toBe(false);
    expect(stationWhere('about ', 'the drop zone', near)).toBe('at the drop zone');
    expect(stationWhere('about ', 'the drop zone', far)).toBe('about 1 mi SSW of the drop zone');
    expect(stationWhere('~', 'the DZ', { distanceMi: 11.5, bearingDeg: 61, compass: 'ENE' })).toBe('~12 mi ENE of the DZ');
    expect(stationSentence(near)).toBe('Observations are from KZZV, at the drop zone');
    expect(stationSentence(far)).toBe('Observations are from KZZV, about 1 mi SSW, not at the drop zone');
  });
});

describe('a radar whose image does not hold the drop zone', () => {
  it('draws no ring, and says in view that the drop zone is outside the image', async () => {
    const { DZ_ON_RADAR_IMAGE } = await import('../src/config/site');
    expect(DZ_ON_RADAR_IMAGE).toBeNull();
    const radar = cardOf(await appAt('', '/'), 'Radar');
    expect(radar).toContain('https://radar.weather.gov/ridge/standard/KZZR_loop.gif');
    expect(radar).not.toContain('radar-dz');
    const text = textOf(radar);
    expect(text).toContain('The drop zone is outside this radar’s image, so no ring marks it.');
    expect(text).not.toContain('marks the drop zone, approximately');
    expect(text).not.toContain('was measured');
    // In view: no fold holds it (the card has none without a ring).
    expect(radar).not.toContain('<details');
  });
});

describe('the Share page, for an address the committed code was not made for', () => {
  it('prints its own address, draws no code, and says none has been made', async () => {
    const { SHARE_CODE_IS_OURS, SHARE_QR_URL } = await import('../src/config/share');
    // The address has a query of its own, which the tag joins and does
    // not break ("?dz=4?ref=qr", as it was appended until 2026-12-02).
    expect(SHARE_QR_URL).toBe('https://example.org/fourth-field/?dz=4&ref=qr');
    expect(SHARE_CODE_IS_OURS).toBe(false);
    const html = await appAt('#share', '/');
    // Printed whole, its query included: the address shown is the address
    // the link opens.
    expect(html).toContain('<a href="https://example.org/fourth-field/?dz=4"><span>https://example.org/</span><span>fourth-field/?dz=4</span></a>');
    expect(html).not.toContain('share-qr');
    expect(html).not.toContain('<path');
    const text = textOf(html);
    expect(text).toContain('No QR code has been made for this address, so there is none to scan here.');
    expect(text).not.toContain('Scan to open');
    expect(text).not.toContain('Point a phone');
  });

  it('is still listed among the pages, since it has an address to give', async () => {
    const { SITE_PAGES } = await import('../src/components/sitePages');
    expect(SITE_PAGES.map((p) => p.href)).toContain('#share');
  });
});

describe('page counts', () => {
  it('are sent to the config’s own count address from its own host, and never to LSPC’s', async () => {
    const { PAGE_COUNT_ENDPOINT, PAGE_COUNT_HOST } = await import('../src/config/pageCount');
    expect(PAGE_COUNT_ENDPOINT).toBe('https://counts.example.org/count');
    expect(PAGE_COUNT_HOST).toBe('example.org');
    const { contentSecurityPolicy } = await import('../src/config/contentPolicy');
    const policy = contentSecurityPolicy({ countEndpoint: PAGE_COUNT_ENDPOINT, connect: [] });
    expect(policy).toContain(' https://counts.example.org/count;');
    expect(policy).not.toContain('goatcounter');
  });
});

describe('a repository on another forge, written with a slash at its end', () => {
  it('is linked as it is, without the slash, and not called GitHub', async () => {
    const { REPO_IS_GITHUB, REPO_URL } = await import('../src/config/site');
    expect(REPO_URL).toBe('https://gitlab.example.org/group/fourth-field');
    expect(REPO_IS_GITHUB).toBe(false);
    const { SITE_PAGES } = await import('../src/components/sitePages');
    expect(SITE_PAGES.find((p) => p.href === REPO_URL)?.label).toBe('Source code');
    expect(SITE_PAGES.some((p) => p.label === 'Source on GitHub')).toBe(false);
  });

  it('gets no GitHub-shaped link: no new-issue address, no file on main', async () => {
    const citations = await appAt('#citations', '/');
    expect(citations).not.toContain('/issues/new');
    expect(citations).not.toContain('Send as a GitHub issue');
    expect(textOf(citations)).toContain('This site’s repository is not on GitHub, so no issue can be filled in from here');
    expect(citations).toContain('href="https://gitlab.example.org/group/fourth-field"');
    for (const { hash, pathname } of ADDRESSES) {
      const html = await appAt(hash, pathname);
      expect(html).not.toContain('/blob/main/');
      expect(html).not.toContain('fourth-field//');
    }
  });

  it('leaves no words drawn as a link with nowhere to lead, on any page', async () => {
    for (const { name, hash, pathname } of ADDRESSES) {
      const html = await appAt(hash, pathname);
      // An anchor with no address, or an empty one.
      expect(html.match(/<a(?![^>]*\shref="[^"]+")[^>]*>/g) ?? [], name).toEqual([]);
    }
  });
});

describe('a station that one feed serves', () => {
  const report: CurrentConditions = {
    station: 'KZZV',
    observedAt: Date.parse('2026-11-06T18:00:00Z'),
    raw: 'KZZV 061800Z AUTO 27008KT 10SM CLR 12/01 A3012',
    source: 'iem',
    wind: { directionDeg: 270, speedKt: 8, gustKt: null },
    visibilitySm: 10,
    skyLayers: [{ cover: 'CLR', baseFtAgl: null }],
    ceilingFtAgl: null,
    skyDecode: 'agrees',
    tempC: 12,
    dewpointC: 1,
    altimeterInHg: 30.12,
    wxString: null,
  };
  const snapshot: WeatherSnapshot = { current: report, currentOtherObservedAt: null, hourly: [], daily: [], windsAloft: [], sun: null, densityAltitude: null, taf: null };

  it('gets a Data health chip that names its feed alone and is never amber for want of the other', async () => {
    const { HAS_BOTH_FEEDS } = await import('../src/config/site');
    const { siteFeedNames, siteObservationFeed, siteProvenance } = await import('../src/hooks/siteSources');
    expect(HAS_BOTH_FEEDS).toBe(false);
    expect(siteObservationFeed(report, null)).toEqual({ detail: 'IEM', fallback: false });
    expect(siteProvenance(snapshot).metar).toEqual({ detail: 'IEM · sky from METAR text · decode agrees', fallback: false });
    expect(siteProvenance(snapshot).metar?.detail).not.toContain('NWS');
    expect(siteFeedNames()).toBe('IEM');
  });

  it('names both feeds for a station that has both, and one for either alone', async () => {
    const { siteFeedNames } = await import('../src/hooks/siteSources');
    expect(siteFeedNames({ iemId: 'XYZ', nwsId: 'KXYZ' })).toBe('IEM and NWS');
    expect(siteFeedNames({ nwsId: 'KXYZ' })).toBe('NWS');
  });

  it('is named on the "Data:" lines by its one feed, in its own state’s network', async () => {
    const html = await appAt('', '/');
    expect(html).toContain('IEM observation · ZZV');
    expect(html).toContain('station=ZZV&amp;network=CO_ASOS');
    expect(html).not.toContain('NWS observation ·');
  });
});

describe('the TAF card, for a chain the relay serves none of', () => {
  const taf: TafForecast = {
    station: 'KZZU',
    raw: 'TAF KZZU 061720Z 0618/0718 27010KT P6SM SKC',
    issuedMs: Date.parse('2026-11-06T17:20:00Z'),
    validRaw: '0618/0718',
    passedOver: [{ station: 'KZZT', none: true }],
  } as TafForecast;

  it.each([true, false])('says the NWS feed had no TAF for the nearer station, whether or not a relay is set (relay %s)', async (relay) => {
    const { TafPanel } = await import('../src/components/TafPanel');
    const text = textOf(renderToStaticMarkup(createElement(TafPanel, { taf, status: idle, relay })));
    expect(text).toContain('Madeup International Airport (KZZT) is nearer, but the NWS feed this page reads had no TAF for it when this was fetched.');
    expect(text).not.toContain('USAF');
    expect(text).not.toContain('aviationweather.gov had no TAF');
    expect(text).toContain('Read KZZT’s TAF at aviationweather.gov');
  });

  it('says what this page holds of the reporting station, and names this build’s own field', async () => {
    const { TafPanel } = await import('../src/components/TafPanel');
    const text = textOf(renderToStaticMarkup(createElement(TafPanel, { taf, status: idle })));
    expect(text).toContain('Terminal Aerodrome Forecast for Elsewhere Municipal Airport (KZZU); this page reads no TAF for KZZV. Regional guidance, not field-specific to ZZ99.');
    expect(text).not.toContain('issues none');
  });

  it('is asked for, since the chain is not empty; an empty chain is answered with no request', async () => {
    const { TAF_IS_FETCHED } = await import('../src/hooks/siteSources');
    expect(TAF_IS_FETCHED).toBe(true);
    const { fetchTafAny } = await import('../src/api/nws');
    const asked = vi.fn(() => Promise.reject(new Error('no request may be made')));
    vi.stubGlobal('fetch', asked);
    try {
      expect(await fetchTafAny([])).toBeNull();
      expect(asked).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('the nearby stations, the pilot links and usairnet, in another state', () => {
  it('credits its own state’s network, and asks that network', async () => {
    const { iemNetworkSource } = await import('../src/config/sources');
    expect(iemNetworkSource('CO_ASOS')).toEqual({ label: 'IEM observations · Colorado ASOS', url: 'https://mesonet.agron.iastate.edu/ASOS/current.phtml?network=CO_ASOS' });
    // A network that is not a state's is credited by its own id.
    expect(iemNetworkSource('CA_ON_ASOS').label).toBe('IEM observations · CA_ON_ASOS');
    const card = cardOf(await appAt('#pilots', '/'), 'Nearby METARs');
    expect(card).toContain('IEM observations · Colorado ASOS');
    expect(card).toContain('network=CO_ASOS');
  });

  it('asks no network where the config names no stations or no network', async () => {
    const { nearbyNetworkToAsk } = await import('../src/domain/nearbyMetars');
    expect(nearbyNetworkToAsk([], 'CO_ASOS')).toBeUndefined();
    expect(nearbyNetworkToAsk([{ id: 'KZZV' }], undefined)).toBeUndefined();
    expect(nearbyNetworkToAsk([{ id: 'KZZV' }], 'CO_ASOS')).toBe('CO_ASOS');
  });

  it('names its own station in the NOTAM note, and says of its private field only what the config holds', async () => {
    const text = textOf(await appAt('#pilots', '/'));
    expect(text).toContain('NOTAMs for KZZV and the airports around the drop zone.');
    expect(text).toContain('The entry for KZZV, where this page’s observations are from; ZZ99 is private-use and has no entry.');
    expect(text).not.toContain('nearest public airport');
  });

  it('links usairnet for its own station in its own state', async () => {
    const { USAIRNET_SOURCE, usairnetSource } = await import('../src/config/sources');
    expect(USAIRNET_SOURCE).toEqual({ label: 'usairnet · KZZV', url: 'https://www.usairnet.com/cgi-bin/launch/code.cgi?state=CO&sta=KZZV' });
    // No state to give usairnet for a station with no IEM network: no link.
    expect(usairnetSource({ id: 'KZZV' })).toBeUndefined();
    const sky = textOf(cardOf(await appAt('', '/'), 'Ceiling &amp; sky'));
    expect(sky).toContain('usairnet KZZV page');
  });
});

describe('figures measured at LSPC’s station', () => {
  it('are not printed beside this build’s station: the cloud comparison, the forecast-gust note', async () => {
    const jumpers = await appAt('', '/');
    const sky = textOf(cardOf(jumpers, 'Ceiling &amp; sky'));
    expect(sky).toContain('Stats for nerds');
    expect(sky).not.toContain('compared with KZZV');
    expect(sky).not.toContain('On hours it reported a ceiling');
    const wind = textOf(cardOf(jumpers, 'Wind'));
    expect(wind).toContain('This page holds no comparison of that gust with KZZV’s reports.');
    expect(wind).not.toContain('gusting hours');
  });

  it('are not said to be this build’s station’s on the research pages', async () => {
    const { RESEARCH_PAGES } = await import('../src/config/site');
    expect(RESEARCH_PAGES).toEqual([]);
    const { WindErrorsPage } = await import('../src/components/WindErrorsPage');
    // The page itself, as another build would draw it were the page named in
    // the config: since 2026-12-04 the route opens the dashboard instead.
    const windErrors = textOf(renderToStaticMarkup(createElement(WindErrorsPage, { data: null, state: 'loading' })));
    expect(windErrors).toContain('The reports are those of the station each section’s title names, counted for another drop zone and not for this page’s station (KZZV).');
    expect(windErrors).not.toContain('The reports are KZZV,');
  });

  it('are not claimed on the winds-method page: no "published" elevation, no "a few feet", no club pin', async () => {
    const text = textOf(await appAt('#winds-method', '/'));
    expect(text).toContain('The card counts altitudes from the elevation this page holds for its reference point, 5,800 ft.');
    expect(text).not.toContain('published elevation');
    expect(text).not.toContain('a few feet');
    expect(text).not.toContain('pin for the club');
  });
});
