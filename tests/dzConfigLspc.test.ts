import { expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import App from '../src/App';
import { parseDzConfig, type DzConfig } from '../src/config/dz/shape';
import lspcJson from '../src/config/dz/lspc.json';
import { qrRows } from '../scripts/qrRows';
import { SHARE_QR_LEVEL, SHARE_QR_REF } from '../src/config/share';
import { shareQrUrl } from '../src/domain/shareCode';
import {
  METAR_STATION_OFFSET,
  NEARBY_METAR_NETWORK,
  NEARBY_METAR_STATIONS,
  nearbyStationsFrom,
  REPO_URL,
  SITE,
  siteFrom,
  SITE_URL,
  WINDS_ALOFT_LEVELS_AGL,
  type SiteConfig,
} from '../src/config/site';
import {
  CITATIONS,
  HOP_AND_POP_FACT,
  JUMP_RUN_AIRSPEED_FACT,
  JUMP_RUN_AIRSPEED_KT,
  profileLabel,
  profileShortLabel,
  resolveThresholds,
  STUDENT_ROUND_RESERVE_FACT,
  WAIVER_TIERS,
} from '../src/config/thresholds';
import { LSPC_STUDENT_NAVIGATOR_SIZES, NAVIGATOR_CHART, STUDENT_RIG_WEIGHT_LB } from '../src/config/canopies';
import { DZ_LINKS, dzLinksFrom } from '../src/config/dzLinks';
import { pilotLinks } from '../src/config/sources';
import { FORECAST_GUST_NOTE } from '../src/config/forecastGustNote';
import { CLOUD_COMPARISON } from '../src/config/cloudComparison';
import { TAF_RELAY_URL } from '../src/config/tafRelay';
import { PAGE_COUNT_ENDPOINT, PAGE_COUNT_HOST } from '../src/config/pageCount';
import { NBM_STATION, STATION as RELAY_TAF_STATION } from '../relay/src/station';
import { CEILING_ERRORS_URL, SITE_PAGES, TALK_URL } from '../src/components/sitePages';
import { WAIVER_SIGN_PHOTO } from '../src/components/common/WaiverSignLink';
import { DisclaimerLine } from '../src/components/DashboardDisclaimer';
import { DensityAltitudePanel } from '../src/components/DensityAltitudePanel';
import { DriftPanel } from '../src/components/DriftPanel';
import { JumpRunMap } from '../src/components/JumpRunMap';
import { WindsAloftPanel } from '../src/components/WindsAloftPanel';
import { WingLoadingPanel } from '../src/components/WingLoadingPanel';
import { evaluateAdvisories } from '../src/domain/advisories';
import { normalizeMetar } from '../src/domain/normalize';
import { saveAnswers } from '../src/api/citationAnswers';
import { METAR_FIXTURE } from '../src/api/fixtures/metar';
import type { WindsAloftLevel } from '../src/domain/types';
// Raw import: the typecheck has no Node types for the tests.
import appPage from '../index.html?raw';
import { describeLspc, itLspc } from './support/lspc';

/* LSPC's config against the app as it is (docs/task-contract-dz-config.md,
 * phase 1; the build brief's lane A, acceptance 1, and lane D, acceptance
 * 2). Most of LSPC's values are still written twice: in the config, and in
 * the constant or the component the app uses. This file imports both and
 * holds them equal, so neither can be changed alone before the constant is
 * moved behind the config.
 *
 * Moved on 2026-12-02, and so no longer compared with the app's constants:
 * the place (SITE.dz, SITE.gpsPin, SITE.timeZone, the town), the stations
 * (SITE.metarStation, SITE.tafStations, SITE.radarSite, NEARBY_METAR_STATIONS
 * and their network), the links (DZ_LINKS) and the two addresses (SITE_URL,
 * REPO_URL). Those constants are now made from this very file, so holding
 * the file equal to them would pass whatever either said. Each is held
 * instead to the value written here, in LSPC_SITE and the lists after it:
 * the value LSPC's page had before the move. A change to one of them in
 * the config now has to be made here as well, by someone who means it. The
 * same goes for what the pages print from them (the header's line, the
 * station and its distance in the banner): compared with the words written
 * here, not with the config.
 *
 * Three kinds of check, by how the code holds the value:
 * - moved behind the config: the config, through the function the app
 *   builds its constant with, against the value written in this file;
 * - an exported constant not yet moved: imported and compared;
 * - a value typed into a component and exported nowhere: the component is
 *   rendered and the value read off the page.
 *
 * Held to this file, and so not to the app, beside the moved values: five
 * things the app does but exports nothing to compare with. The order of
 * the station's two feeds (IEM first), that the tiers bind students, the
 * tiers' unit, the research pages' ids (through the table in their check)
 * and that there is one aircraft. The app could change any of the five
 * with this suite green; each is what the code does as read on 2026-12-02.
 *
 * The last test changes every value of the config in turn, and takes every
 * part away, and wants some check to fail each time: so "every value" is
 * counted, not claimed, and the few values no check can reach are a
 * written list (NOT_HELD) with the reason beside each. */

/* ---- LSPC's moved values, as they stood in the code before the move ---- */

/** `SITE` as src/config/site.ts wrote it out until 2026-12-02, with the
 *  three things the move added to it: the town (typed into the header
 *  until then), whether the field is private-use (typed into the Chart
 *  Supplement link's note), and that the point is the landing area. */
const LSPC_SITE: SiteConfig = {
  dz: {
    name: "Lincoln Sport Parachute Club (Brown's Airport)",
    icao: 'NE69',
    fieldUse: 'private',
    town: 'Weeping Water, NE',
    lat: 40.8703,
    lon: -96.1085,
    elevationFt: 1182,
    isLandingArea: true,
  },
  gpsPin: { lat: 40.8675, lon: -96.11, source: 'the maintainer', date: '2026-11-24', caveat: 'not confirmed against a pilot’s GPS' },
  metarStation: {
    id: 'KPMV',
    iemId: 'PMV',
    iemNetwork: 'NE_ASOS',
    nwsId: 'KPMV',
    name: 'Plattsmouth Municipal / Douglas V Duey Field',
    lat: 40.9502,
    lon: -95.9179,
    elevationFt: 1204,
    reportIntervalMin: 20,
  },
  tafStations: [
    { id: 'KOFF', name: 'Offutt AFB', lat: 41.1183, lon: -95.9124, nwsProductLocation: 'OFF' },
    { id: 'KOMA', name: 'Omaha Eppley Airfield', lat: 41.3032, lon: -95.8941, nwsProductLocation: 'OMA' },
    { id: 'KLNK', name: 'Lincoln Airport', lat: 40.851, lon: -96.759, nwsProductLocation: 'LNK' },
  ],
  radarSite: { id: 'KOAX', name: 'NWS Omaha / Valley', lat: 41.3203, lon: -96.3667 },
  timeZone: 'America/Chicago',
};

const LSPC_NEARBY = {
  stations: [
    { id: 'KPMV', iemId: 'PMV', name: 'Plattsmouth' },
    { id: 'KOFF', iemId: 'OFF', name: 'Offutt AFB' },
    { id: 'KOMA', iemId: 'OMA', name: 'Omaha Eppley' },
    { id: 'KMLE', iemId: 'MLE', name: 'Omaha Millard' },
    { id: 'KLNK', iemId: 'LNK', name: 'Lincoln' },
    { id: 'KAFK', iemId: 'AFK', name: 'Nebraska City' },
  ],
  network: 'NE_ASOS',
};

const LSPC_LINKS = [
  { label: 'skydivelspc.com', url: 'https://skydivelspc.com/', about: 'the club’s website' },
  {
    label: 'BurbleMe app (Android)',
    url: 'https://play.google.com/store/apps/details?id=com.burble&hl=en_US',
    about: 'Burble’s app; the club’s manifest is in it, not on a web page',
  },
  { label: 'BurbleMe app (iPhone)', url: 'https://apps.apple.com/us/app/burbleme/id835467501' },
  { label: 'Burble storefront', url: 'https://store.burblesoft.com/?dz_id=6743', about: 'the club’s store' },
  { label: 'Facebook', url: 'https://www.facebook.com/skydivelspc' },
  { label: 'Instagram', url: 'https://www.instagram.com/skydivelspc/' },
];

const LSPC_SITE_URL = 'https://amelia-m.github.io/lspc-weather/';
const LSPC_REPO_URL = 'https://github.com/amelia-m/lspc-weather';

/* ---- The app, rendered once: built for LSPC's config as the file has it ---- */

/** Runs once, on first use, so a check that is never reached costs nothing
 *  and the many runs of the last test share one render. */
function once<T>(make: () => T): () => T {
  let made: { value: T } | undefined;
  return () => (made ??= { value: make() }).value;
}

/** A winds table with a row at each whole thousand feet up to 13,000. */
const LEVELS: WindsAloftLevel[] = Array.from({ length: 14 }, (_, i) => ({
  altitudeFtAgl: i * 1000,
  altitudeFtMsl: i * 1000 + SITE.dz.elevationFt,
  directionDeg: 270,
  speedKt: 10 + i,
  tempC: 10 - 2 * i,
}));

const page = {
  /** The dashboard. No effect runs in a static render, so nothing is fetched. */
  app: once(() => {
    vi.stubGlobal('window', { location: { hash: '', pathname: '/' } });
    // React warns, once per run, that the card grid's layout effect does
    // nothing in a static render. True, and not this test's business; any
    // other error still prints.
    const printed = console.error;
    const quiet = vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      if (!String(args[0]).startsWith('Warning: useLayoutEffect does nothing on the server')) printed(...args);
    });
    try {
      return renderToStaticMarkup(createElement(App));
    } finally {
      quiet.mockRestore();
      vi.unstubAllGlobals();
    }
  }),
  drift: once(() => renderToStaticMarkup(createElement(DriftPanel, { levels: LEVELS, source: 'open-meteo' }))),
  windsAloft: once(() =>
    renderToStaticMarkup(
      createElement(WindsAloftPanel, {
        levels: LEVELS,
        source: 'open-meteo',
        validity: { validMs: Date.parse('2026-10-08T03:00:00Z') },
        unit: 'kt',
        onUnitChange: () => {},
      } as never),
    ),
  ),
  densityAltitude: once(() => renderToStaticMarkup(createElement(DensityAltitudePanel, { da: null }))),
  jumpRun: once(() => renderToStaticMarkup(createElement(JumpRunMap, { trackDeg: 270 }))),
  disclaimerLine: once(() => renderToStaticMarkup(createElement(DisclaimerLine, { onReadFull: () => {} }))),
  wingLoading: once(() => renderToStaticMarkup(createElement(WingLoadingPanel))),
  /** The gust-ceiling flag under the first tier: 14 kt gusting 15 kt, at
   *  that tier's 16 mph ceiling. */
  gustFlag: once(() => {
    const current = normalizeMetar({ ...METAR_FIXTURE[0], wspd: 14, wgst: 15 });
    const snapshot = { current, hourly: [], daily: [], windsAloft: [], sun: null, densityAltitude: null, taf: null };
    return evaluateAdvisories(snapshot, resolveThresholds(WAIVER_TIERS[0].id), Date.parse('2025-06-27T13:30:00Z')).find((a) => a.id === 'gust-limit');
  }),
  /** The key the citation answers are stored under. */
  answersKey: once(() => {
    const keys: string[] = [];
    vi.stubGlobal('localStorage', { setItem: (k: string) => keys.push(k) });
    try {
      saveAnswers({} as never);
    } finally {
      vi.unstubAllGlobals();
    }
    return keys;
  }),
};

/** Whether a rendered page holds some words. A plain `toContain` would
 *  print the whole page, tens of thousands of characters, on a failure. */
function expectOn(html: string, words: string): void {
  expect(html.includes(words), `the page to hold: ${words}`).toBe(true);
}

const fmtFt = (ft: number): string => ft.toLocaleString('en-US');
/** As React writes an apostrophe into markup. */
const inMarkup = (s: string): string => s.replace(/'/g, '&#x27;');

/* ---- The checks, by the contract's scope row ---- */

interface Check {
  row: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  title: string;
  check: (cfg: DzConfig) => void;
}

const CHECKS: Check[] = [
  {
    row: 1,
    title: 'the name, field identifier and its use, town, time zone, point and elevation, as written here',
    check(cfg) {
      const site = siteFrom(cfg);
      expect(site.dz).toEqual(LSPC_SITE.dz);
      expect(site.timeZone).toBe(LSPC_SITE.timeZone);
      // The landing area is the reference point (SITE.dz is both), so the
      // config writes it once and lists no landing areas.
      expect(cfg.site.landingAreas).toBeUndefined();
    },
  },
  {
    row: 1,
    title: 'the GPS point as written here, and the attribution the jump-run image prints under it',
    check(cfg) {
      expect(siteFrom(cfg).gpsPin).toEqual(LSPC_SITE.gpsPin);
      const { source, date, caveat } = cfg.site.gpsPoint!;
      expectOn(page.jumpRun(), `GPS point, as ${source} believes it (${date}; ${caveat}).`);
    },
  },
  {
    row: 1,
    title: 'the header’s line and the Pilots links’ private-use note, word for word as before the move',
    check() {
      // What the page prints from the moved values: held to these words,
      // not to the config, which the page is now made from.
      expectOn(page.app(), `${inMarkup("Lincoln Sport Parachute Club (Brown's Airport)")} (NE69) · Weeping Water, NE · obs from KPMV<`);
      // On the Pilots tab's Chart Supplement link.
      const chartSupplement = pilotLinks(Date.parse('2026-12-01T00:00:00Z')).find((l) => l.label.startsWith('Chart Supplement'));
      expect(chartSupplement?.note).toBe('Plattsmouth (KPMV), the nearest public airport; NE69 is private-use and has no entry.');
      expect(chartSupplement?.url).toMatch(/&ident=KPMV$/);
    },
  },
  {
    row: 2,
    title: 'the reporting station as written here, on both feeds, with its measured interval',
    check(cfg) {
      expect(siteFrom(cfg).metarStation).toEqual(LSPC_SITE.metarStation);
      // IEM first, NWS second: the order the observation is read in.
      expect(cfg.stations.reporting.feeds.map(({ feed }) => feed)).toEqual(['iem', 'nws']);
    },
  },
  {
    row: 2,
    title: 'the six nearby stations and their one IEM network, as written here',
    check(cfg) {
      expect(nearbyStationsFrom(cfg)).toEqual(LSPC_NEARBY);
    },
  },
  {
    row: 2,
    title: 'the TAF chain in its order, and the radar site, as written here',
    check(cfg) {
      const site = siteFrom(cfg);
      expect(site.tafStations).toEqual(LSPC_SITE.tafStations);
      expect(site.radarSite).toEqual(LSPC_SITE.radarSite);
    },
  },
  {
    row: 3,
    title: 'the highest exit as the top of the winds table and of the Drift card’s exit options',
    check(cfg) {
      const highest = cfg.jumping?.exitAltitudes?.highest?.ftAgl;
      expect(highest).toBe(Math.max(...WINDS_ALOFT_LEVELS_AGL));
      const html = page.drift();
      const exit = html.slice(html.indexOf('Exit (ft AGL)'), html.indexOf('</select>', html.indexOf('Exit (ft AGL)')));
      const offered = [...exit.matchAll(/<option value="(\d+)"/g)].map((m) => Number(m[1]));
      expect(offered.length).toBeGreaterThan(1);
      expect(Math.max(...offered)).toBe(highest);
    },
  },
  {
    row: 3,
    title: 'the usual exit as the altitude the Drift card opens on',
    check(cfg) {
      // The exit-separation line names the wind at the card's exit altitude.
      expectOn(page.drift(), `Forecast wind at ${fmtFt(cfg.jumping!.exitAltitudes!.usual!.ftAgl)} ft AGL:`);
    },
  },
  {
    row: 3,
    title: 'the fold as the altitude the folded winds table shows rows to, which the card calls the usual max',
    check(cfg) {
      const fold = cfg.jumping!.exitAltitudes!.windsTableFold!.ftAgl;
      expectOn(page.windsAloft(), `Showing key altitudes to ${fmtFt(fold)} ft (${cfg.site.shortName}’s usual max)`);
    },
  },
  {
    row: 3,
    title: 'one aircraft, with the jump-run airspeed and its attribution as JUMP_RUN_AIRSPEED_FACT gives them',
    check(cfg) {
      expect(cfg.jumping?.aircraft).toHaveLength(1);
      const plane = cfg.jumping!.aircraft![0];
      const speed = plane.jumpRunAirspeed!;
      expect({ low: speed.lowKt, high: speed.highKt }).toEqual(JUMP_RUN_AIRSPEED_KT);
      expect(speed.source).toBe(JUMP_RUN_AIRSPEED_FACT.source);
      expect(speed.date).toBe(JUMP_RUN_AIRSPEED_FACT.date);
      // The fact's claim, rebuilt from the config's parts: the short name,
      // the type and the two figures.
      expect(`${cfg.site.shortName}’s ${plane.type}s typically fly jump run at about ${speed.lowKt} to ${speed.highKt} kt indicated`).toBe(
        JUMP_RUN_AIRSPEED_FACT.claim,
      );
      // The short type is the Density altitude card's subtitle.
      expectOn(page.densityAltitude(), `>${plane.shortType} climb performance<`);
    },
  },
  {
    row: 4,
    title: 'the posted tiers of WAIVER_TIERS, binding students, under the selector’s label',
    check(cfg) {
      const policy = cfg.limits!.windTiers!;
      // The config holds each figure as the sign posts it, with the unit
      // said once on the policy (a drop zone may post in knots); the app's
      // constant still names the unit in each field. The same figures.
      expect(policy.unit).toBe('mph');
      expect(policy.tiers.map(({ id, label, wind, gust }) => ({ id, label, windMph: wind, gustMph: gust }))).toEqual(WAIVER_TIERS);
      // A tier is a student profile: its label says so, and its thresholds
      // carry the student's opening and visibility figures.
      expect(policy.binds).toBe('student');
      for (const tier of WAIVER_TIERS) {
        expect(profileLabel(tier.id)).toBe(`Student · ${policy.label} · ${tier.label}`);
        expect(profileShortLabel(tier.id)).toContain(`Student · ${policy.label} `);
      }
    },
  },
  {
    row: 4,
    title: 'the policy’s citation as CITATIONS.lspcWaiver prints it, and the photo of the sign',
    check(cfg) {
      const policy = cfg.limits!.windTiers!;
      const c = CITATIONS.lspcWaiver;
      expect({ source: policy.citation.source, ref: policy.citation.ref, url: policy.citation.url, note: policy.citation.caveat }).toEqual({
        source: c.source,
        ref: c.ref,
        url: c.url,
        note: c.note,
      });
      // The date is the one the citation's own note gives the transcription.
      expect(c.note).toContain(`in this repository since ${policy.citation.date})`);
      expect(WAIVER_SIGN_PHOTO).toBe(`${import.meta.env.BASE_URL}${policy.signPhoto?.file}`);
    },
  },
  {
    row: 4,
    title: 'the approval rule every tier’s guidance prints, and the gust wording the gust-ceiling flag prints',
    check(cfg) {
      const policy = cfg.limits!.windTiers!;
      for (const tier of WAIVER_TIERS) {
        expect(resolveThresholds(tier.id).windGuidance).toContain(`mph. ${policy.approvalRule} Under SIM 2-2`);
      }
      expect(page.gustFlag()?.guidance).toBe(
        `Gusts are at or above the ${policy.label} gust ceiling for this experience tier (${policy.gustWording}).`,
      );
    },
  },
  {
    row: 4,
    title: 'the two dated facts, claim, source and date, as the cards print them',
    check(cfg) {
      for (const [mine, theirs] of [
        [cfg.facts?.studentRoundReserve, STUDENT_ROUND_RESERVE_FACT],
        [cfg.facts?.hopAndPop, HOP_AND_POP_FACT],
      ] as const) {
        expect({ claim: mine?.claim, source: mine?.source, date: mine?.date }).toEqual({
          claim: theirs.claim,
          source: theirs.source,
          date: theirs.date,
        });
      }
    },
  },
  {
    row: 5,
    title: 'the six links of the "At the DZ" list, as written here',
    check(cfg) {
      expect(dzLinksFrom(cfg)).toEqual(LSPC_LINKS);
    },
  },
  {
    row: 6,
    title: 'the title and description of index.html, and the heading of the page',
    check(cfg) {
      expect(/<title>([^<]*)<\/title>/.exec(appPage)?.[1]).toBe(cfg.page?.title);
      expect(/<meta\s+name="description"\s+content="([^"]*)"/.exec(appPage)?.[1]).toBe(cfg.page?.description);
      expectOn(page.app(), `<h1>${cfg.page?.heading}</h1>`);
    },
  },
  {
    row: 6,
    title: 'the address the site is deployed at and the repository’s, as written here',
    check(cfg) {
      expect(cfg.page?.url).toBe(LSPC_SITE_URL);
      expect(cfg.page?.repoUrl).toBe(LSPC_REPO_URL);
    },
  },
  {
    row: 6,
    title: 'the Share page’s QR code: the code of the address, made again here',
    check(cfg) {
      expect(cfg.page?.qrRows).toEqual(qrRows(shareQrUrl(LSPC_SITE_URL, SHARE_QR_REF), SHARE_QR_LEVEL));
    },
  },
  {
    row: 6,
    title: 'whom the banner’s short line names, beside the station and its distance',
    check(cfg) {
      expectOn(page.disclaimerLine(), `>Not endorsed by USPA, ${cfg.page?.disclaimerNames}, or by any instructor or S&amp;TA.<`);
      // The station and the distance are worked from the moved values, so
      // they are held to the words the banner had before the move.
      expectOn(page.disclaimerLine(), 'Observations are from KPMV, about 11 mi ENE, not at the drop zone');
      expect(Math.round(METAR_STATION_OFFSET.distanceMi)).toBe(11);
    },
  },
  {
    row: 6,
    title: 'the prefix the citation answers are stored under',
    check(cfg) {
      expect(page.answersKey()).toEqual([`${cfg.page?.storagePrefix}:citationAnswers`]);
    },
  },
  {
    row: 7,
    title: 'the student canopies behind the Wing loading card: chart, sizes and rig weight',
    check(cfg) {
      const canopy = cfg.extras!.canopy!;
      expect(canopy.chart.rows).toEqual(NAVIGATOR_CHART);
      expect(canopy.studentSizes.sqFt).toEqual(LSPC_STUDENT_NAVIGATOR_SIZES);
      expect(canopy.rigWeight.lb).toBe(STUDENT_RIG_WEIGHT_LB);
      const c = CITATIONS.pdNavigator;
      const mine = canopy.chart.citation;
      expect({ source: mine.source, ref: mine.ref, url: mine.url, note: mine.caveat }).toEqual({ source: c.source, ref: c.ref, url: c.url, note: c.note });
      expect(c.note).toContain(`transcribed by the maintainer on ${mine.date};`);
      expect(c.source).toBe(`${canopy.maker}, ${canopy.model} Wing Loading Chart (TABLE-0122 Rev.A)`);
      // The card names the model over its size box.
      expectOn(page.wingLoading(), `${canopy.model} (sq ft)`);
    },
  },
  {
    row: 7,
    title: 'the forecast-gust comparison of FORECAST_GUST_NOTE, figure for figure',
    check(cfg) {
      const { station, source, date, ...figures } = cfg.extras!.comparisons!.forecastGust!;
      const n = FORECAST_GUST_NOTE;
      expect(figures).toEqual({
        from: n.from,
        to: n.to,
        gustingHours: n.gustingHours,
        above: n.above,
        same: n.same,
        below: n.below,
        meanKt: n.meanKt,
        medianMissKt: n.medianMissKt,
        p90MissKt: n.p90MissKt,
        strongGustKt: n.strongGustKt,
        strongMeanKt: n.strongMeanKt,
        noGustHours: n.noGustHours,
        noGustMeanKt: n.noGustMeanKt,
      });
      expect({ source, date }).toEqual({ source: n.doc, date: n.readOn });
      expect(n.sentence).toContain(`set against ${station}'s reports`);
    },
  },
  {
    row: 7,
    title: 'the cloud-cover comparison of CLOUD_COMPARISON, figure for figure, against the reporting station',
    check(cfg) {
      const { period, ceilingHours, noCeilingHours, exactlyNoneOrAll, station } = cfg.extras!.comparisons!.cloudCover!;
      expect({ period, ceilingHours, noCeilingHours, exactlyNoneOrAll }).toEqual(CLOUD_COMPARISON);
      expect(station).toBe(LSPC_SITE.metarStation.id);
    },
  },
  {
    row: 7,
    title: 'the relay’s address and the two stations the relay serves',
    check(cfg) {
      expect(cfg.extras?.relay).toEqual({ url: TAF_RELAY_URL, tafStation: RELAY_TAF_STATION, nbmStation: NBM_STATION });
    },
  },
  {
    row: 7,
    title: 'the page counter’s endpoint, counting on the host of the page’s address',
    check(cfg) {
      expect(cfg.extras?.pageCount?.endpoint).toBe(PAGE_COUNT_ENDPOINT);
      // The counted host is worked from the moved address, so both are
      // held to the host written here.
      expect(new URL(cfg.page!.url!).hostname).toBe('amelia-m.github.io');
      expect(PAGE_COUNT_HOST).toBe('amelia-m.github.io');
    },
  },
  {
    row: 7,
    title: 'the four research pages the footer lists, and no other page',
    check(cfg) {
      const href: Record<string, string> = {
        parity: '#parity',
        'wind-errors': '#wind-errors',
        'ceiling-errors': CEILING_ERRORS_URL,
        talk: TALK_URL,
      };
      const listed = SITE_PAGES.map((p) => p.href);
      for (const id of cfg.extras!.researchPages!) expect(listed, id).toContain(href[id]);
      expect([...cfg.extras!.researchPages!].sort()).toEqual(Object.keys(href).sort());
      // What is left once they are taken out is what any instance has.
      const generic = listed.filter((h) => !Object.values(href).includes(h));
      expect(generic).toEqual(['#citations', '#winds-method', '#share', LSPC_REPO_URL]);
    },
  },
];

// Each check sets LSPC's config against what the app holds, and the app
// holds LSPC's values only when the run is for LSPC's config.
describeLspc('LSPC’s config holds what the app holds today', () => {
  const cfg = parseDzConfig(lspcJson);
  it.each(CHECKS)('scope row $row: $title', ({ check }) => check(cfg));
});

describeLspc('the app’s moved constants are made from the chosen config', () => {
  // The checks above hold the config, through the functions, to the values
  // written in this file. This holds the constants the cards import to
  // those same values, so a constant that stopped being made from the
  // config, or a build of this suite for another drop zone, shows here.
  itLspc('SITE, the nearby stations, the links and the two addresses are LSPC’s as written here', () => {
    expect(SITE).toEqual(LSPC_SITE);
    expect({ stations: NEARBY_METAR_STATIONS, network: NEARBY_METAR_NETWORK }).toEqual(LSPC_NEARBY);
    expect(DZ_LINKS).toEqual(LSPC_LINKS);
    expect(SITE_URL).toBe(LSPC_SITE_URL);
    expect(REPO_URL).toBe(LSPC_REPO_URL);
  });
});

/* ---- Every value, counted ---- */

/**
 * The values of the config no check above holds, each with why. The last
 * test wants every one of these to be changeable without a check failing,
 * so an entry that a later check comes to hold has to be taken off.
 */
const NOT_HELD: Record<string, string> = {
  schema: 'the shape’s version, not a value of LSPC’s; the check in shape.ts holds it',
  'site.referencePoint.source': 'who gave the point is for the reader of the file (a comment in site.ts until the move): no card prints it',
  'site.referencePoint.date': 'as its source',
  'stations.reporting.reportInterval.source': 'how the interval was measured is for the reader of the file (a comment in site.ts until the move): no card prints it',
  'stations.reporting.reportInterval.date': 'as its source',
  // Who gave each link and when: for the reader of the file (the header
  // comment of dzLinks.ts until the move). The card prints a link's label,
  // address and description, and `dzLinksFrom` passes on nothing else.
  ...Object.fromEntries(
    Array.from({ length: 6 }, (_, i) => [
      [`links[${i}].source`, 'who gave the link is for the reader of the file: the card prints the label, the address and the description'],
      [`links[${i}].date`, 'as its source'],
    ]).flat(),
  ),
  'extras.canopy.studentSizes.source': 'who gave the sizes is in a comment in canopies.ts, not in a value',
  'extras.canopy.studentSizes.date': 'as its source',
  'extras.canopy.rigWeight.source': 'who weighed the rig is in a comment in canopies.ts, not in a value',
  'extras.canopy.rigWeight.date': 'as its source',
  'extras.comparisons.cloudCover.source': 'the document and its run date are in a comment in cloudComparison.ts, not in a value',
  'extras.comparisons.cloudCover.date': 'as its source',
};

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

/** Every value in the config and every part of it, as (path, a copy of
 *  the config with that one thing changed or taken away). Notes are left
 *  out: the app never shows one, so nothing can hold one. */
function* oneChangeEach(root: Json): Generator<{ path: string; how: 'changed' | 'removed'; config: Json }> {
  const copyWith = (keys: (string | number)[], edit: (parent: Record<string, Json>, key: string | number) => void): Json => {
    const copy: Json = JSON.parse(JSON.stringify(root));
    let parent = copy as Record<string, Json>;
    for (const k of keys.slice(0, -1)) parent = parent[k] as Record<string, Json>;
    edit(parent, keys[keys.length - 1]);
    return copy;
  };
  const label = (keys: (string | number)[]): string => keys.map((k, i) => (typeof k === 'number' ? `[${k}]` : i === 0 ? k : `.${k}`)).join('');
  function* walk(v: Json, keys: (string | number)[]): Generator<{ path: string; how: 'changed' | 'removed'; config: Json }> {
    if (keys.length > 0) {
      yield {
        path: label(keys),
        how: 'removed',
        config: copyWith(keys, (p, k) => (Array.isArray(p) ? (p as Json[]).splice(k as number, 1) : delete p[k])),
      };
    }
    if (typeof v === 'number') {
      // A small step, so a coordinate stays a coordinate and a count a count.
      yield { path: label(keys), how: 'changed', config: copyWith(keys, (p, k) => (p[k] = Number.isInteger(v) ? v + 1 : v + 0.0001)) };
    } else if (typeof v === 'string') {
      yield { path: label(keys), how: 'changed', config: copyWith(keys, (p, k) => (p[k] = `${v}x`)) };
    } else if (Array.isArray(v)) {
      for (const [i, x] of v.entries()) yield* walk(x, [...keys, i]);
    } else if (typeof v === 'object' && v !== null) {
      for (const [k, x] of Object.entries(v)) if (k !== 'note') yield* walk(x, [...keys, k]);
    }
  }
  yield* walk(root, []);
}

/** Whether some check fails on a config. */
function failsACheck(cfg: Json): boolean {
  for (const { check } of CHECKS) {
    try {
      check(cfg as unknown as DzConfig);
    } catch {
      return true;
    }
  }
  return false;
}

describeLspc('every value of LSPC’s config is held to the app', () => {
  it('fails a check when any one value is changed, or any part is taken away', () => {
    expect(failsACheck(lspcJson as Json)).toBe(false);
    const slipped: string[] = [];
    let tried = 0;
    for (const { path, how, config } of oneChangeEach(lspcJson as Json)) {
      tried += 1;
      if (!failsACheck(config)) slipped.push(`${path} (${how})`);
    }
    // 274 values changed and 392 parts taken away since the links took
    // their sources (262 and 380 when this was written);
    // a walk that stopped early would report nothing slipped.
    expect(tried).toBeGreaterThan(600);
    const expected = Object.keys(NOT_HELD).flatMap((p) => [`${p} (changed)`, `${p} (removed)`]);
    expect(slipped.sort()).toEqual(expected.sort());
  });
});
