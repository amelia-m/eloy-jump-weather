import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  applyStationRule,
  cadenceWindow,
  dzSetupUrls,
  emptyReason,
  formatDzSetup,
  keptAnswer,
  nearestPlusWithin,
  parseIemReports,
  productNamesStation,
  reportCadence,
  reportsFromNwsObservations,
  slimAnswer,
  STATION_RULE,
  stationCandidates,
  statesAround,
  tafCodeOf,
  type Answer,
  type DzSetupResult,
  type ListedStation,
  type RawNwsObservationList,
  type RawNwsPoint,
  type RawNwsStationList,
  type StationCandidate,
  type StationReport,
  type TafCheck,
} from '../src/domain/dzSetup';
import { lookUpDzSetup, networkGet, REFERENCE_PIN, replay, USER_AGENT, type Get, type SavedAnswers } from '../scripts/dzSetupLookup';
import { METAR_STATION_OFFSET, SITE } from '../src/config/site';

/* The setup lookup on saved answers: every request two live runs made on
 * 2026-12-02 (about 01:14Z), for Skydive Arizona's reference point and for
 * LSPC's drop zone point, written by scripts/dzSetup.ts --save-answers.
 * Each answer is cut to the fields the lookup reads (`slimAnswer`) and no
 * record is dropped from any list, so the station lists, the networks and
 * two days of reports are whole. nws-observations-KP08.json is the one
 * trimmed list: the newest 12 of the 112 observations the NWS API held for
 * Coolidge over the same two days, enough to show records with and without
 * their text. */
const FILES = import.meta.glob('./fixtures/dzSetup/*.json', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const file = <T>(name: string): T => JSON.parse(FILES[`./fixtures/dzSetup/${name}`]) as T;
const SDAZ = file<SavedAnswers>('sdaz.answers.json');
const LSPC = file<SavedAnswers>('lspc.answers.json');
const KP08_AT_NWS = file<RawNwsObservationList>('nws-observations-KP08.json');

const run = async (saved: SavedAnswers, get: Get = replay(saved), request = saved.request): Promise<DzSetupResult> => (await lookUpDzSetup(request, get)).result;
const ids = (stations: readonly { id: string }[]): string[] => stations.map((s) => s.id);
const listedFor = (r: DzSetupResult, kind: 'reports' | 'taf'): ListedStation[] => r.stations.filter((s) => s.listedFor.includes(kind));
const station = (r: DzSetupResult, id: string): ListedStation => {
  const s = r.stations.find((x) => x.id === id);
  if (!s) throw new Error(`${id} is not listed`);
  return s;
};
const source = (r: DzSetupResult, name: string) => {
  const s = r.sources.find((x) => x.name === name);
  if (!s) throw new Error(`no source line named ${name}: ${r.sources.map((x) => x.name).join(', ')}`);
  return s;
};

/** The saved answers with some addresses answered another way. */
const withAnswers =
  (saved: SavedAnswers, change: (url: string) => Partial<Answer> | null): Get =>
  async (url, as) => {
    const base = await replay(saved)(url, as);
    const changed = change(url);
    return changed ? ({ ...base, ...changed } as Answer) : base;
  };
const failed = (error: string, status: number | null = null): Partial<Answer> => ({ ok: false, status, error, data: undefined } as Partial<Answer>);

describe('the setup lookup at Skydive Arizona\'s reference point', () => {
  it('replays every request of the saved run, so the test rests on answers and not on gaps', async () => {
    const r = await run(SDAZ);
    expect(r.sources.filter((s) => !s.ok)).toEqual([]);
    expect(SDAZ.request).toMatchObject({ lat: 32.80482, lon: -111.57939 });
  });

  it('lists Coolidge and Casa Grande as the two nearest reporting stations, where the survey put them', async () => {
    const reports = listedFor(await run(SDAZ), 'reports');
    expect(ids(reports)).toEqual(['KP08', 'KCGZ', 'KA39', 'KMZJ', 'KAVQ']);
    // The survey's figures (12.9 and 14.6 mi) were for a point typed from
    // memory 0.44 mi west-north-west of this one, so Coolidge,
    // to the north-east, is nearer here and Casa Grande, to the
    // north-west, farther.
    expect(reports[0].distanceMi).toBeCloseTo(12.68, 1);
    expect(reports[1].distanceMi).toBeCloseTo(15.03, 1);
    expect(Math.abs(reports[0].distanceMi - 12.9)).toBeLessThan(0.5);
    expect(Math.abs(reports[1].distanceMi - 14.6)).toBeLessThan(0.5);
    expect(reports.map((s) => s.compass)).toEqual(['NE', 'NW', 'WNW', 'SE', 'SE']);
  });

  it('takes the union of the two lists: the nearest station is in IEM\'s network and not the gridpoint\'s', async () => {
    const r = await run(SDAZ);
    const p08 = station(r, 'KP08');
    expect(p08).toMatchObject({ inNwsList: false, inIemNetwork: true, iemId: 'P08', iemNetwork: 'AZ_ASOS', positionFrom: 'iem' });
    expect(station(r, 'KCGZ')).toMatchObject({ inNwsList: true, inIemNetwork: true, iemId: 'CGZ', nwsProvider: 'ASOS-HFM' });
    // The identifier built from IEM's is the one its own reports open with.
    expect(p08.idInReports).toBe('KP08');
  });

  it('says what the NWS API answered by name, which the list does not settle', async () => {
    const r = await run(SDAZ);
    // Three stations outside the NWS list: the API answers for two of them
    // and has never heard of the third.
    expect(station(r, 'KP08').nwsByName).toMatchObject({ state: 'report', hasText: false, hasWind: true });
    expect(station(r, 'KAVQ').nwsByName).toMatchObject({ state: 'report', hasText: false, hasWind: false });
    expect(station(r, 'KMZJ').nwsByName).toMatchObject({ state: 'not-found', error: null });
    // A 404 by name is an answer about the station, not a source failing.
    expect(source(r, 'NWS API, each listed station by name')).toMatchObject({ ok: true, detail: '10 asked: 9 answered with an observation, 1 answered 404' });
  });

  it('lists the five TAFs the survey found, Tucson\'s from IEM\'s list alone', async () => {
    const r = await run(SDAZ);
    const tafs = listedFor(r, 'taf');
    expect(ids(tafs)).toEqual(['KIWA', 'KPHX', 'KSDL', 'KTUS', 'KDVT']);
    expect(tafs.map((s) => Number(s.distanceMi.toFixed(1)))).toEqual([35.0, 50.2, 59.7, 60.3, 67.6]);
    expect(tafs.every((s) => s.taf.state === 'yes' && s.iemTafMark === true)).toBe(true);
    expect(station(r, 'KTUS')).toMatchObject({ inNwsList: false, taf: { issuingOffice: 'KTWC' } });
    expect(station(r, 'KIWA').taf.issuingOffice).toBe('KPSR');
    // No reporting station in the list has one, and the row says so.
    expect(listedFor(r, 'reports').map((s) => s.taf.state)).toEqual(['none', 'none', 'none', 'none', 'none']);
  });

  it('gives the place facts, the radar and USGS\'s elevation for each pin', async () => {
    const r = await run(SDAZ);
    expect(r.place).toEqual({ city: 'Eloy', state: 'AZ', office: 'PSR', gridId: 'PSR', gridX: 174, gridY: 27, forecastZone: 'AZZ553', countyZone: 'AZC021', timeZone: 'America/Phoenix' });
    expect(r.radar.nwsChoice).toBe('KIWA');
    expect(r.radar.nwsChoiceSite?.distanceMi).toBeCloseTo(33.9, 1);
    expect(ids(r.radar.nearest)).toEqual(['KIWA', 'KEMX', 'KFSX']);
    // The survey's elevations for the same four points (1,508, 1,506,
    // 1,509 and 1,510 ft).
    expect(r.pins.map((p) => [p.name, p.elevationFt])).toEqual([[REFERENCE_PIN, 1508], ['North', 1506], ['South', 1509], ['East', 1510]]);
    expect(r.referenceElevationFt).toBe(1508);
    expect(r.pins[0].fromReference).toBeNull();
    expect(r.pins[1].fromReference).toMatchObject({ compass: 'NW' });
    expect(r.pins[1].fromReference?.distanceFt).toBeGreaterThan(780);
    expect(r.pins[1].fromReference?.distanceFt).toBeLessThan(850);
  });

  it('gives each station\'s elevation against the point\'s by each feed\'s figure, and drops neither', async () => {
    const r = await run(SDAZ);
    expect(station(r, 'KP08').elevationDiffFt).toEqual({ iem: 45, nws: null });
    expect(station(r, 'KCGZ').elevationDiffFt).toEqual({ iem: -45, nws: -45 });
    // Scottsdale: 1,509 ft at IEM, 1,430 ft in the NWS list.
    expect(station(r, 'KSDL').byFeed).toMatchObject({ iem: { elevationFt: 1509 }, nws: { elevationFt: 1430 } });
    expect(station(r, 'KSDL').elevationDiffFt).toEqual({ iem: 1, nws: -78 });
  });

  it('lists the NWS list\'s fire-weather and mesonet stations apart, and none takes a reporting place', async () => {
    const r = await run(SDAZ);
    expect(r.otherNwsStations.map((s) => [s.id, s.nwsProvider])).toEqual([
      ['QGLA3', 'RAWS'],
      ['TTBA3', 'RAWS'],
      ['QHTA3', 'RAWS'],
      ['MAWA', 'MesoWest'],
      ['MATW', 'MesoWest'],
      ['QHQA3', 'RAWS'],
    ]);
    expect(r.otherNwsStations.every((s) => s.distanceMi <= STATION_RULE.maxMi)).toBe(true);
  });
});

describe('the setup lookup at LSPC\'s drop zone point', () => {
  it('is run for the point the app uses', () => {
    expect(LSPC.request).toMatchObject({ lat: SITE.dz.lat, lon: SITE.dz.lon });
  });

  it('lists Plattsmouth nearest, at the distance and bearing the app prints', async () => {
    const r = await run(LSPC);
    expect(r.sources.filter((s) => !s.ok)).toEqual([]);
    const reports = listedFor(r, 'reports');
    expect(ids(reports)).toEqual(['KPMV', 'KOFF', 'KAFK', 'KMLE', 'KOMA']);
    const pmv = reports[0];
    // The Surface wind card's "(11 mi ENE of the DZ)" is these two, rounded.
    expect(Math.round(pmv.distanceMi)).toBe(Math.round(METAR_STATION_OFFSET.distanceMi));
    expect(pmv.compass).toBe(METAR_STATION_OFFSET.compass);
    expect(Math.abs(pmv.distanceMi - METAR_STATION_OFFSET.distanceMi)).toBeLessThan(0.1);
    expect(pmv).toMatchObject({ iemId: SITE.metarStation.iemId, iemNetwork: SITE.metarStation.iemNetwork, inNwsList: true });
  });

  it('finds the grid, the radar and the time zone the app is configured with', async () => {
    const r = await run(LSPC);
    expect(r.place).toMatchObject({ office: 'OAX', gridId: 'OAX', gridX: 77, gridY: 42, forecastZone: 'NEZ067', timeZone: SITE.timeZone, city: 'Weeping Water', state: 'NE' });
    expect(r.radar.nwsChoice).toBe(SITE.radarSite!.id);
    expect(r.radar.nearest[0].id).toBe(SITE.radarSite!.id);
    // The station list crosses three state lines inside the rule's reach.
    expect(r.statesAsked).toEqual(['IA', 'KS', 'MO', 'NE']);
  });

  it('does not give Audubon or Hebron the TAF that Alaska\'s ADU and Hawaii\'s HJH codes would lend them', async () => {
    const r = await run(LSPC);
    const { answers } = await lookUpDzSetup(LSPC.request, replay(LSPC));
    const candidates = stationCandidates(LSPC.request, answers.nwsStations, answers.iem, answers.tafLocations);
    // Both codes are keys in NWS's TAF location list, and both stations are
    // nearer than three of the five TAFs listed: read from the list alone
    // they would be the third and fourth.
    for (const id of ['KADU', 'KHJH']) {
      const c = candidates.find((x) => x.id === id) as StationCandidate;
      expect(c, id).toMatchObject({ tafCodeListed: true, iemTafMark: false });
      expect(c.distanceMi, id).toBeLessThan(station(r, 'KSTJ').distanceMi);
    }
    expect(ids(listedFor(r, 'taf'))).toEqual(['KOMA', 'KLNK', 'KSTJ', 'KOFK', 'KSUX']);
    expect(source(r, 'NWS TAF products, by station').detail).toBe('14 asked: 12 name the station, 2 name another, 0 have no product');
    expect(listedFor(r, 'taf').map((s) => s.taf.issuingOffice)).toEqual(['KOAX', 'KOAX', 'KEAX', 'KOAX', 'KFSD']);
  });

  it('gives USGS\'s elevation for both of the app\'s points', async () => {
    const r = await run(LSPC);
    expect(r.pins.map((p) => [p.name, p.elevationFt])).toEqual([[REFERENCE_PIN, 1165], ['GPS point', 1156]]);
    expect(r.pins[1].fromReference).toMatchObject({ compass: 'SSW' });
    expect(station(r, 'KPMV').elevationDiffFt).toEqual({ iem: 33, nws: 36 });
  });
});

describe('the station rule', () => {
  const at = (...miles: number[]) => miles.map((distanceMi, i) => ({ id: `S${i}`, distanceMi }));

  it('keeps the nearest five however far, inside the cap', () => {
    expect(ids(nearestPlusWithin(at(140, 12, 90, 40, 60, 149, 31), 5, 30, 150))).toEqual(['S1', 'S6', 'S3', 'S4', 'S2']);
  });

  it('keeps a sixth and a seventh when they are inside the distance', () => {
    expect(nearestPlusWithin(at(5, 10, 15, 20, 25, 28, 30, 30.1), 5, 30, 150).map((s) => s.distanceMi)).toEqual([5, 10, 15, 20, 25, 28, 30]);
  });

  it('lists nothing past the cap, even with fewer than five inside it', () => {
    expect(nearestPlusWithin(at(20, 150, 150.1, 400), 5, 30, 150).map((s) => s.distanceMi)).toEqual([20, 150]);
    expect(nearestPlusWithin(at(151, 400), 5, 30, 150)).toEqual([]);
  });

  it('at Eloy fills the fifth reporting place by count, 4.5 mi past the distance, and stops there', async () => {
    const r = await run(SDAZ);
    const reports = listedFor(r, 'reports');
    expect(reports.filter((s) => s.distanceMi <= STATION_RULE.reportsWithinMi)).toHaveLength(4);
    expect(reports[4]).toMatchObject({ id: 'KAVQ' });
    expect(reports[4].distanceMi).toBeGreaterThan(STATION_RULE.reportsWithinMi);
    // Chandler is a third of a mile farther than Marana and is the sixth.
    expect(r.stations.find((s) => s.id === 'KCHD')).toBeUndefined();
  });

  it('at LSPC fills three TAF places by count, past 75 mi', async () => {
    const tafs = listedFor(await run(LSPC), 'taf');
    expect(tafs.filter((s) => s.distanceMi <= STATION_RULE.tafsWithinMi).map((s) => s.id)).toEqual(['KOMA', 'KLNK']);
    expect(tafs.slice(2).every((s) => s.distanceMi > STATION_RULE.tafsWithinMi && s.distanceMi <= STATION_RULE.maxMi)).toBe(true);
  });

  const NOW = Date.UTC(2026, 11, 2, 1, 14);
  const candidate = (id: string, distanceMi: number, over: Partial<StationCandidate> = {}): StationCandidate => ({
    id,
    name: id,
    lat: 0,
    lon: 0,
    positionFrom: 'iem',
    distanceMi,
    bearingDeg: 0,
    compass: 'N',
    byFeed: { nws: null, iem: { lat: 0, lon: 0, elevationFt: 1000 } },
    inNwsList: false,
    nwsProvider: null,
    inIemNetwork: true,
    iemId: id.slice(1),
    iemNetwork: 'ZZ_ASOS',
    iemOnline: true,
    iemAwosMark: false,
    iemArchiveBegin: null,
    timeZone: null,
    metar: true,
    latestIem: { at: new Date(NOW - 20 * 60_000).toISOString(), raw: null },
    iemCurrentsRead: true,
    tafCode: tafCodeOf(id),
    tafCodeListed: false,
    iemTafMark: false,
    ...over,
  });

  it('passes over a station with no report in a day and says so, and still lists one whose last report is not known', () => {
    const quiet = candidate('KQQQ', 5, { latestIem: { at: new Date(NOW - 30 * 3_600_000).toISOString(), raw: null } });
    const never = candidate('KNNN', 6, { latestIem: null });
    // Not in IEM, so nothing says when it last reported: not known is not quiet.
    const unknown = candidate('KUUU', 7, { inIemNetwork: false, iemId: null, iemCurrentsRead: false, latestIem: null });
    const live = [8, 9, 10, 11, 12].map((d, i) => candidate(`KL${i}${i}`, d));
    const sel = applyStationRule([quiet, never, unknown, ...live], new Map(), NOW);
    expect(ids(sel.reports)).toEqual(['KUUU', 'KL00', 'KL11', 'KL22', 'KL33', 'KL44']);
    expect(ids(sel.silent)).toEqual(['KQQQ', 'KNNN']);
  });

  it('counts a TAF the product confirmed, and one both lists name when the product could not be read, and no other', () => {
    const check = (state: TafCheck['state']): TafCheck => ({ state, issuedAt: null, issuingOffice: null, error: state === 'not-read' ? 'timed out' : null });
    const both = { tafCodeListed: true, iemTafMark: true };
    const stations = [
      candidate('KAAA', 10, both),
      candidate('KBBB', 20, { tafCodeListed: true, iemTafMark: false }),
      candidate('KCCC', 30, both),
      candidate('KDDD', 40, { tafCodeListed: true, iemTafMark: false }),
      candidate('KEEE', 50),
    ];
    const checks = new Map([['KAAA', check('yes')], ['KBBB', check('other-station')], ['KCCC', check('not-read')], ['KDDD', check('not-read')]]);
    expect(ids(applyStationRule(stations, checks, NOW).tafs)).toEqual(['KAAA', 'KCCC']);
  });

  it('reads a TAF product as a station\'s only when its text opens with that station', () => {
    const product = '000\nFTUS43 KOAX 012320\nTAFOMA\nTAF\nKOMA 012320Z 0200/0306 18012KT P6SM SCT250\n';
    expect(productNamesStation(product, 'KOMA')).toBe(true);
    expect(productNamesStation(product, 'KOAX')).toBe(false);
    expect(productNamesStation('FTAK31 PAFC 012324\nTAFADU\nTAF\nPADU 012324Z 0200/0224 05012KT P6SM', 'KADU')).toBe(false);
    expect(tafCodeOf('KOMA')).toBe('OMA');
    expect(tafCodeOf('PADU')).toBe('PADU');
  });
});

describe('a station\'s reporting cadence over two days', () => {
  it('counts Coolidge\'s reports, their minutes and their groups from IEM\'s archive', async () => {
    const c = station(await run(SDAZ), 'KP08').cadence;
    expect(c).toMatchObject({
      from: 'iem',
      windowStart: '2026-11-30T01:00Z',
      windowEnd: '2026-12-02T01:00Z',
      count: 144,
      minutes: [{ minute: 0, count: 48 }, { minute: 20, count: 48 }, { minute: 40, count: 48 }],
      commonGap: { minutes: 20, count: 143, ofGaps: 143 },
      hoursWithReports: 48,
      hoursInWindow: 48,
      silentHoursUtc: [],
      roundTheClock: true,
      withText: 144,
      withGust: 10,
      withSky: 140,
      // An AWOS reporting whole degrees: no T group in any report.
      withTenthsTemp: 0,
      withTsno: 1,
    });
  });

  it('shows an hourly ASOS beside it: one report an hour, each with the tenths group', async () => {
    const c = station(await run(SDAZ), 'KCGZ').cadence;
    expect(c).toMatchObject({ count: 48, minutes: [{ minute: 56, count: 48 }], commonGap: { minutes: 60, count: 47, ofGaps: 47 }, withTenthsTemp: 48, withGust: 4, roundTheClock: true });
  });

  it('calls a station round the clock through one missed hour, which is an outage and not its hours', async () => {
    const c = station(await run(LSPC), 'KOMA').cadence;
    expect(c).toMatchObject({ count: 47, hoursWithReports: 47, hoursInWindow: 48, silentHoursUtc: [], roundTheClock: true });
    expect(c?.longestGap?.minutes).toBe(120);
  });

  const window = cadenceWindow(Date.UTC(2026, 11, 2, 1, 14));
  const report = (day: number, hour: number, minute: number, raw: string | null = 'KZZZ 000000Z AUTO 18010KT 10SM CLR 20/05 A2990 RMK AO2'): StationReport => ({
    atMs: Date.UTC(2026, 10, 30 + day, hour, minute),
    raw,
  });

  it('measures over the 48 whole hours before the top of the current hour', () => {
    expect([new Date(window.startMs).toISOString(), new Date(window.endMs).toISOString()]).toEqual(['2026-11-30T01:00:00.000Z', '2026-12-02T01:00:00.000Z']);
  });

  it('shows the hours a part-time station keeps: silent at the same hours on both days', () => {
    const reports = [0, 1].flatMap((day) => Array.from({ length: 12 }, (_, i) => report(day, 12 + i, 53)));
    const c = reportCadence(reports, window, 'iem');
    expect(c.count).toBe(24);
    expect(c.hoursWithReports).toBe(24);
    expect(c.silentHoursUtc).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(c.roundTheClock).toBe(false);
    expect(c.longestGap).toEqual({ minutes: 13 * 60, after: '2026-11-30T23:53Z' });
    expect(formatDzSetup(withCadence(c))).toContain('24 of 48; none at 00-11Z');
  });

  it('counts a report once, and none outside the span', () => {
    const c = reportCadence([report(0, 5, 15), report(0, 5, 15), report(0, 5, 35), report(0, 0, 59), report(2, 1, 0)], window, 'iem');
    expect(c.count).toBe(2);
    expect(c.commonGap).toEqual({ minutes: 20, count: 1, ofGaps: 1 });
  });

  it('reads the groups from the report\'s body and remarks, each where it belongs', () => {
    const c = reportCadence(
      [
        report(0, 5, 0, 'KZZZ 300500Z AUTO VRB05G15KT 10SM FEW030 20/05 A2990 RMK AO2 T02010052 TSNO'),
        // A peak-wind remark is not a gust group, and "SCT V BKN" in the
        // remarks is not a sky group.
        report(0, 6, 0, 'KZZZ 300600Z AUTO 18010KT 10SM 20/05 A2990 RMK AO2 PK WND 17031/2120 SCT V BKN'),
        report(0, 7, 0, 'KZZZ 300700Z 18010G25KT 1/4SM FG VV002 M01/M02 A2990'),
        // A reading served without its text: counted as a report, and in
        // none of the group counts either way.
        report(0, 8, 0, null),
      ],
      window,
      'nws',
    );
    expect(c).toMatchObject({ from: 'nws', count: 4, withText: 3, withGust: 2, withSky: 2, withTenthsTemp: 1, withTsno: 1 });
  });

  it('says so when a station sent nothing in the span', () => {
    const c = reportCadence([], window, 'iem');
    expect(c).toMatchObject({ count: 0, commonGap: null, longestGap: null, hoursWithReports: 0, roundTheClock: false, minutes: [] });
  });

  it('reads IEM\'s archive table by station, and the NWS API\'s observations with and without text', () => {
    const byStation = parseIemReports('station,valid,metar\nP08,2026-11-30 01:00,KP08 300100Z AUTO 00000KT 10SM CLR 20/06 A2995 RMK AO2\nCGZ,2026-11-30 01:56,M\nnot a row\n');
    expect([...byStation.keys()]).toEqual(['P08', 'CGZ']);
    expect(byStation.get('P08')).toEqual([{ atMs: Date.UTC(2026, 10, 30, 1, 0), raw: 'KP08 300100Z AUTO 00000KT 10SM CLR 20/06 A2995 RMK AO2' }]);
    expect(byStation.get('CGZ')).toEqual([{ atMs: Date.UTC(2026, 10, 30, 1, 56), raw: null }]);

    const fromNws = reportsFromNwsObservations(KP08_AT_NWS);
    expect(fromNws).toHaveLength(12);
    // The three newest came without their text, and so did one older
    // than five that have it.
    expect(fromNws.map((r) => r.raw != null)).toEqual([false, false, false, true, true, true, true, false, true, true, true, true]);
    expect(fromNws[3]).toEqual({ atMs: Date.UTC(2026, 11, 1, 22, 20), raw: 'KP08 012220Z AUTO 19017KT 10SM CLR 26/06 A2972 RMK AO2' });
  });
});

/** A result holding one listed station with the given cadence, to read a
 *  cadence's row in the printed table. */
function withCadence(cadence: ListedStation['cadence']): DzSetupResult {
  return {
    generatedAt: '2026-12-02T01:14:00.000Z',
    point: { name: null, lat: 1, lon: 2 },
    rule: STATION_RULE,
    place: null,
    radar: { nwsChoice: null, nearest: [], nwsChoiceSite: null },
    pins: [],
    referenceElevationFt: null,
    stations: [
      {
        id: 'KZZZ',
        name: 'A station',
        lat: 0,
        lon: 0,
        positionFrom: 'iem',
        distanceMi: 10,
        bearingDeg: 90,
        compass: 'E',
        byFeed: { nws: null, iem: { lat: 0, lon: 0, elevationFt: 1000 } },
        inNwsList: false,
        nwsProvider: null,
        inIemNetwork: true,
        iemId: 'ZZZ',
        iemNetwork: 'ZZ_ASOS',
        iemOnline: true,
        iemAwosMark: false,
        iemArchiveBegin: null,
        timeZone: null,
        metar: true,
        latestIem: null,
        iemCurrentsRead: true,
        tafCode: 'ZZZ',
        tafCodeListed: false,
        iemTafMark: false,
        listedFor: ['reports'],
        elevationDiffFt: { iem: null, nws: null },
        nwsByName: { state: 'not-found', at: null, hasText: false, hasWind: false, error: null },
        taf: { state: 'none', issuedAt: null, issuingOffice: null, error: null },
        cadence,
        cadenceError: null,
        idInReports: null,
      },
    ],
    silent: [],
    otherNwsStations: [],
    counts: { nwsList: null, iem: [], tafLocations: null, candidatesInReach: 1 },
    statesAsked: [],
    sources: [],
  };
}

describe('one source failing', () => {
  it('is reported by name with its reason, and everything that does not rest on it prints as before', async () => {
    const whole = await run(SDAZ);
    const currents = dzSetupUrls.iemCurrents('AZ');
    const r = await run(SDAZ, withAnswers(SDAZ, (url) => (url === currents ? failed('HTTP 503', 503) : null)));
    // The failure, where a reader looks for it.
    expect(r.sources.filter((s) => !s.ok).map((s) => s.name)).toEqual(['IEM AZ_ASOS newest reports']);
    expect(source(r, 'IEM AZ_ASOS newest reports')).toEqual({ name: 'IEM AZ_ASOS newest reports', ok: false, status: 503, detail: 'HTTP 503', url: currents });
    const text = formatDzSetup(r);
    expect(text).toMatch(/IEM AZ_ASOS newest reports\s+FAILED\s+HTTP 503\n/);
    expect(text).toContain('1 of 13 did not answer. What rests on them above says "not read", which is not "none".');
    // What rested on it says it was not read, not that there was none.
    expect(station(r, 'KP08')).toMatchObject({ iemCurrentsRead: false, latestIem: null });
    expect(text).toMatch(/KP08\s+AZ_ASOS as P08\s+1944-07-10\s+not read\s+no\s/);
    // Everything else is the whole run's: the place, the radar, the pins,
    // the same stations with the same two days of reports, the TAFs.
    expect({ ...r, sources: [], stations: [] }).toEqual({ ...whole, sources: [], stations: [] });
    expect(ids(r.stations)).toEqual(ids(whole.stations));
    expect(r.stations.map((s) => [s.cadence, s.taf, s.nwsByName, s.elevationDiffFt])).toEqual(whole.stations.map((s) => [s.cadence, s.taf, s.nwsByName, s.elevationDiffFt]));
    expect(r.sources.filter((s) => s.ok)).toEqual(whole.sources.filter((s) => s.name !== 'IEM AZ_ASOS newest reports'));
  });

  it('at IEM\'s network leaves the NWS list\'s stations, each saying IEM was not read, with their two days from the NWS API', async () => {
    const network = dzSetupUrls.iemNetwork('AZ');
    // Without IEM the rule lists two stations the saved run never asked
    // about by name, and asks the NWS API for every station's two days,
    // which the saved run never needed. Answers of the right shape stand
    // in for those: Casa Grande's saved answer by name, and the Coolidge
    // observations for the two days, whichever station is asked.
    const standIn = (url: string): Partial<Answer> | null =>
      /\/observations\?start=/.test(url)
        ? { ok: true, status: 200, data: KP08_AT_NWS }
        : /\/observations\/latest$/.test(url) && !SDAZ.asked[url]
          ? SDAZ.asked[dzSetupUrls.nwsLatest('KCGZ')]
          : null;
    const r = await run(SDAZ, withAnswers(SDAZ, (url) => (url === network ? failed('HTTP 503', 503) : standIn(url))));
    expect(r.sources.filter((s) => !s.ok).map((s) => [s.name, s.detail])).toEqual([['IEM AZ_ASOS network', 'HTTP 503']]);
    expect(ids(listedFor(r, 'reports'))).toEqual(['KCGZ', 'KA39', 'KCHD', 'KIWA', 'KFFZ']);
    expect(ids(listedFor(r, 'taf'))).toEqual(['KIWA', 'KPHX', 'KSDL', 'KDVT']);
    // What IEM would have said is not known, which is not a no.
    expect(station(r, 'KCGZ')).toMatchObject({ inIemNetwork: null, iemId: null, inNwsList: true, positionFrom: 'nws' });
    expect(formatDzSetup(r)).toMatch(/KCGZ\s+not read\s/);
    // The two days come from the feed that did answer, and say so.
    expect(station(r, 'KCGZ').cadence).toMatchObject({ from: 'nws', count: 12, withText: 8 });
    expect(r.place).toMatchObject({ gridId: 'PSR', gridX: 174, gridY: 27 });
    expect(r.pins.map((p) => p.elevationFt)).toEqual([1508, 1506, 1509, 1510]);
  });

  it('is reported when the answer arrives empty, which a 200 would otherwise hide', async () => {
    const stationsUrl = 'https://api.weather.gov/gridpoints/PSR/174,27/stations';
    expect(SDAZ.asked[stationsUrl]?.ok).toBe(true);
    const r = await run(SDAZ, withAnswers(SDAZ, (url) => (url === stationsUrl ? { data: { features: [] } } : null)));
    expect(r.sources.filter((s) => !s.ok).map((s) => [s.name, s.detail, s.status])).toEqual([["NWS gridpoint's station list", 'answered with no stations', 200]]);
    // IEM's stations still print, each saying the NWS list was not read.
    expect(ids(listedFor(r, 'reports'))).toEqual(['KP08', 'KCGZ', 'KA39', 'KMZJ', 'KAVQ']);
    expect(listedFor(r, 'reports').map((s) => s.inNwsList)).toEqual([null, null, null, null, null]);
    expect(ids(listedFor(r, 'taf'))).toEqual(['KIWA', 'KPHX', 'KSDL', 'KTUS', 'KDVT']);
    expect(r.otherNwsStations).toEqual([]);
  });

  it('at the point lookup costs the place and the station list, each said, and nothing else', async () => {
    const pointUrl = dzSetupUrls.point(SDAZ.request);
    const refused = withAnswers(SDAZ, (url) => (url === pointUrl ? failed('fetch failed (ECONNREFUSED)') : null));
    // With no state known, IEM cannot be asked either, and the lines say why.
    const bare = await run(SDAZ, refused);
    expect(bare.place).toBeNull();
    expect(source(bare, 'NWS point lookup')).toMatchObject({ ok: false, detail: 'fetch failed (ECONNREFUSED)' });
    expect(source(bare, "NWS gridpoint's station list").detail).toMatch(/^not asked: its address comes from the point lookup/);
    expect(source(bare, 'IEM ASOS networks').detail).toMatch(/^not asked: no state is known/);
    expect(bare.stations).toEqual([]);
    expect(bare.radar.nearest[0]).toMatchObject({ id: 'KIWA' });
    expect(bare.pins.map((p) => p.elevationFt)).toEqual([1508, 1506, 1509, 1510]);
    expect(formatDzSetup(bare)).toContain('Not read: the point lookup did not answer');

    // Given the state by hand, the stations and TAFs are all there again.
    const r = await run(SDAZ, refused, { ...SDAZ.request, states: ['az'] });
    expect(r.statesAsked).toEqual(['AZ']);
    expect(ids(listedFor(r, 'reports'))).toEqual(['KP08', 'KCGZ', 'KA39', 'KMZJ', 'KAVQ']);
    expect(ids(listedFor(r, 'taf'))).toEqual(['KIWA', 'KPHX', 'KSDL', 'KTUS', 'KDVT']);
    expect(r.radar).toMatchObject({ nwsChoice: null, nwsChoiceSite: null });
  });

  it('at USGS leaves the elevation differences unknown and the stations in place', async () => {
    const reference = dzSetupUrls.elevation(SDAZ.request);
    const r = await run(SDAZ, withAnswers(SDAZ, (url) => (url === reference ? { data: { value: -1000000 } } : null)));
    expect(source(r, `USGS elevation, ${REFERENCE_PIN}`)).toMatchObject({ ok: false, detail: 'answered without an elevation for the point' });
    expect(r.pins.map((p) => p.elevationFt)).toEqual([null, 1506, 1509, 1510]);
    expect(station(r, 'KP08').elevationDiffFt).toEqual({ iem: null, nws: null });
    expect(station(r, 'KP08').byFeed.iem?.elevationFt).toBe(1553);
    expect(formatDzSetup(r)).toContain('not known: the point has no elevation');
    expect(ids(listedFor(r, 'reports'))).toEqual(['KP08', 'KCGZ', 'KA39', 'KMZJ', 'KAVQ']);
  });

  it('at a TAF product leaves that TAF unconfirmed, listed on the two lists\' word and labelled', async () => {
    const newest = dzSetupUrls.tafNewest('TUS');
    const r = await run(SDAZ, withAnswers(SDAZ, (url) => (url === newest ? failed('timed out after 30000 ms') : null)));
    expect(station(r, 'KTUS').taf).toMatchObject({ state: 'not-read', error: 'timed out after 30000 ms' });
    expect(ids(listedFor(r, 'taf'))).toEqual(['KIWA', 'KPHX', 'KSDL', 'KTUS', 'KDVT']);
    expect(source(r, 'NWS TAF products, by station')).toMatchObject({ ok: false });
    expect(source(r, 'NWS TAF products, by station').detail).toContain('not read: KTUS (timed out after 30000 ms)');
    expect(formatDzSetup(r)).toContain('listed by NWS and IEM; product not read (timed out after 30000 ms)');
  });

  it('at NWS\'s TAF list still finds the TAFs by IEM\'s mark and the product\'s text, and with IEM gone too says not read, never "no"', async () => {
    const locations = dzSetupUrls.tafLocations();
    const r = await run(SDAZ, withAnswers(SDAZ, (url) => (url === locations ? failed('HTTP 500', 500) : null)));
    expect(r.sources.filter((s) => !s.ok).map((s) => s.name)).toEqual(['NWS TAF locations']);
    expect(ids(listedFor(r, 'taf'))).toEqual(['KIWA', 'KPHX', 'KSDL', 'KTUS', 'KDVT']);
    expect(station(r, 'KIWA')).toMatchObject({ tafCodeListed: null, iemTafMark: true, taf: { state: 'yes' } });
    // IEM's network was read and marks no TAF at Coolidge.
    expect(station(r, 'KP08').taf.state).toBe('none');

    const network = dzSetupUrls.iemNetwork('AZ');
    const neither = await run(
      SDAZ,
      withAnswers(SDAZ, (url) =>
        url === locations || url === network
          ? failed('HTTP 500', 500)
          : /\/observations\?start=/.test(url)
            ? { ok: true, status: 200, data: KP08_AT_NWS }
            : /\/observations\/latest$/.test(url) && !SDAZ.asked[url]
              ? SDAZ.asked[dzSetupUrls.nwsLatest('KCGZ')]
              : null,
      ),
    );
    expect(listedFor(neither, 'taf')).toEqual([]);
    expect(station(neither, 'KCGZ').taf).toMatchObject({ state: 'not-read', error: "neither NWS's TAF list nor IEM's network was read" });
    const text = formatDzSetup(neither);
    expect(text).toContain('None found, with sources not read: see SOURCES for what did not answer.');
    expect(text).not.toContain('None within 150 mi.');
  });

  it('at IEM\'s archive leaves the cadence unread, with the reason in the row', async () => {
    const r = await run(SDAZ, withAnswers(SDAZ, (url) => (url.includes('/cgi-bin/request/asos.py') ? { data: 'ERROR: too many requests' } : null)));
    expect(source(r, 'IEM report archive, 48 hours').ok).toBe(false);
    expect(source(r, 'IEM report archive, 48 hours').detail).toContain('something other than its report table');
    expect(station(r, 'KP08')).toMatchObject({ cadence: null });
    expect(station(r, 'KP08').cadenceError).toContain('something other than its report table');
    expect(ids(listedFor(r, 'reports'))).toEqual(['KP08', 'KCGZ', 'KA39', 'KMZJ', 'KAVQ']);
  });
});

describe('a request over the network', () => {
  afterEach(() => vi.unstubAllGlobals());
  const answering = (respond: (url: string, init: RequestInit) => Response | Promise<Response>) => {
    const calls: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return respond(url, init);
    });
    return calls;
  };

  it('comes back as an answer, under a client name that names nobody', async () => {
    const calls = answering(() => new Response('{"value": 1507.98}', { status: 200 }));
    const a = await networkGet('https://example.test/elevation', 'json');
    expect(a).toMatchObject({ url: 'https://example.test/elevation', ok: true, status: 200, data: { value: 1507.98 } });
    expect((calls[0].init.headers as Record<string, string>)['User-Agent']).toBe(USER_AGENT);
    expect(USER_AGENT).toBe('dz-setup-lookup');
    expect(USER_AGENT).not.toMatch(/@|https?:/);
  });

  it('keeps a refusal as that source\'s failure, with its status, and does not ask again', async () => {
    const calls = answering(() => new Response('blocked', { status: 403 }));
    expect(await networkGet('https://example.test/refused', 'json')).toMatchObject({ ok: false, status: 403, error: 'HTTP 403' });
    expect(calls).toHaveLength(1);
  });

  it('keeps a thrown fetch and a body that will not parse as failures, never a throw', async () => {
    answering(() => {
      throw Object.assign(new TypeError('fetch failed'), { cause: { code: 'ECONNREFUSED' } });
    });
    expect(await networkGet('https://example.test/down', 'json')).toMatchObject({ ok: false, status: null, error: 'fetch failed (ECONNREFUSED)' });
    answering(() => new Response('<html>not json</html>', { status: 200 }));
    expect(await networkGet('https://example.test/html', 'json')).toMatchObject({ ok: false, status: 200, error: 'answered with a body that is not JSON' });
    // Asked for as text, the same body is the answer.
    expect(await networkGet('https://example.test/html', 'text')).toMatchObject({ ok: true, data: '<html>not json</html>' });
  });
});

describe('answers as kept', () => {
  it('names an empty answer for each source that can be empty, and passes a full one', () => {
    expect(emptyReason('point', { properties: {} })).toBe('answered without a forecast grid for the point');
    expect(emptyReason('nwsStations', { features: [] })).toBe('answered with no stations');
    expect(emptyReason('iemNetwork', {})).toBe('answered with no stations');
    expect(emptyReason('iemCurrents', { data: [] })).toBe('answered with no reports');
    expect(emptyReason('tafLocations', { locations: {} })).toBe('answered with no TAF locations');
    expect(emptyReason('radarStations', { features: [] })).toBe('answered with no radar sites');
    expect(emptyReason('elevation', { value: null })).toBe('answered without an elevation for the point');
    expect(emptyReason('elevation', { value: '1507.98' })).toBeNull();
    expect(emptyReason('iemReports', 'station,valid,metar\n')).toBe('answered with no reports');
    expect(emptyReason('tafProduct', {})).toBe('answered with no product text');
    // A code with no TAF product is an answer, not a fault.
    expect(emptyReason('tafNewest', { '@graph': [] })).toBeNull();
    // In the saved run every request was answered but one: Pinal Airpark
    // asked by name, a 404, which is an answer about the station.
    expect(Object.entries(SDAZ.asked).filter(([, a]) => !a.ok).map(([url, a]) => [url, a.status])).toEqual([[dzSetupUrls.nwsLatest('KMZJ'), 404]]);
    expect(Object.values(LSPC.asked).every((a) => a.ok)).toBe(true);
  });

  it('keeps a failure as it came, and turns an empty success into one', () => {
    const at = { url: 'https://example.test/x', readAt: '2026-12-02T01:14:00.000Z' };
    expect(keptAnswer('nwsStations', { ...at, status: 403, ok: false, error: 'HTTP 403' })).toEqual({ ...at, status: 403, ok: false, error: 'HTTP 403' });
    expect(keptAnswer('nwsStations', { ...at, status: 200, ok: true, data: { features: [] } })).toEqual({ ...at, status: 200, ok: false, error: 'answered with no stations' });
  });

  it('cuts an answer to the fields read without dropping a record, and cutting twice changes nothing', () => {
    const radar = {
      '@context': [],
      features: [
        { id: 'x', geometry: { type: 'Point', coordinates: [-111.67, 33.289] }, properties: { id: 'KIWA', name: 'Phoenix', stationType: 'WSR-88D', latency: { current: 1 }, rda: { status: 'Operate' } } },
        { id: 'y', geometry: { type: 'Point', coordinates: [-110.63, 31.894] }, properties: { id: 'KEMX', name: 'Tucson', stationType: 'WSR-88D', rda: {} } },
      ],
    };
    const once = slimAnswer('radarStations', radar);
    expect(once).toEqual({
      features: [
        { geometry: { coordinates: [-111.67, 33.289] }, properties: { id: 'KIWA', name: 'Phoenix', stationType: 'WSR-88D' } },
        { geometry: { coordinates: [-110.63, 31.894] }, properties: { id: 'KEMX', name: 'Tucson', stationType: 'WSR-88D' } },
      ],
    });
    expect(slimAnswer('radarStations', once)).toEqual(once);
  });

  it('asks IEM about the point\'s own state, its nearest place\'s, each station\'s in reach, and any given by hand', () => {
    const at = { url: 'https://example.test/x', readAt: '2026-12-02T01:14:00.000Z', status: 200 };
    const request = { name: null, lat: 41.0, lon: -95.9, pins: [], states: [' sd ', 'not a state'], nowMs: 0 };
    // A point in an Iowa zone whose nearest place is across the river.
    const point: Answer<RawNwsPoint> = { ...at, ok: true, data: { properties: { gridId: 'OAX', forecastZone: 'https://api.weather.gov/zones/forecast/IAZ069', relativeLocation: { properties: { city: 'Bellevue', state: 'NE' } } } } };
    const zone = (st: string): string => `https://api.weather.gov/zones/forecast/${st}Z001`;
    const stations: Answer<RawNwsStationList> = {
      ...at,
      ok: true,
      data: {
        features: [
          { geometry: { coordinates: [-95.0, 40.2] }, properties: { stationIdentifier: 'KAAA', forecast: zone('MO') } },
          // Past the rule's 150 mi: its state is not asked on its account.
          { geometry: { coordinates: [-101.0, 38.0] }, properties: { stationIdentifier: 'KBBB', forecast: zone('KS') } },
        ],
      },
    };
    expect(statesAround(request, point, stations)).toEqual(['IA', 'MO', 'NE', 'SD']);
    expect(statesAround({ ...request, states: [] }, { ...at, status: null, ok: false, error: 'HTTP 500' }, null)).toEqual([]);
  });

  it('asks the point at four decimals, which is all the endpoint takes, and IEM by one underscore', () => {
    expect(dzSetupUrls.point({ lat: 32.80482, lon: -111.57939 })).toBe('https://api.weather.gov/points/32.8048,-111.5794');
    expect(dzSetupUrls.point({ lat: 40.8703, lon: -96.1085 })).toBe('https://api.weather.gov/points/40.8703,-96.1085');
    expect(dzSetupUrls.iemNetwork('NE')).toBe('https://mesonet.agron.iastate.edu/geojson/network/NE_ASOS.geojson');
  });
});

describe('the printed table and the JSON', () => {
  it('prints the stations, what serves them and how they report', async () => {
    const text = formatDzSetup(await run(SDAZ));
    expect(text).toContain('Free data sources for Skydive Arizona, 32.80482, -111.57939');
    expect(text).toContain('Forecast office     PSR; forecast grid PSR 174,27');
    expect(text).toContain("Radar, NWS's choice KIWA (Phoenix), 33.9 mi N");
    expect(text).toMatch(/KP08\s+Coolidge\s+12\.7 mi\s+NE 044°\s+1,553 ft \| none\s+\+45 ft \| none/);
    expect(text).toMatch(/KCGZ\s+Casa Grande, Casa Grande Municipal Airport\s+15\.0 mi\s+NW 314°\s+1,463 ft \| 1,463 ft\s+-45 ft \| -45 ft/);
    expect(text).toMatch(/KP08\s+AZ_ASOS as P08\s+1944-07-10\s+12-02 01:00Z\s+no\s+12-02 00:20Z, no text, wind\s+no\s/);
    expect(text).toMatch(/KMZJ\s+AZ_ASOS as MZJ\s+1942-09-12\s+12-02 00:55Z\s+no\s+404\s/);
    expect(text).toMatch(/KP08\s+144\s+:00 x48, :20 x48, :40 x48\s+20 min \(143 of 143\)\s+48 of 48\s+10 of 144\s+140 of 144\s+0 of 144\s+1 of 144\s+IEM/);
    expect(text).toMatch(/KTUS\s+TUCSON INTL AIRPORT\s+60\.3 mi\s+SE 141°\s+2,556 ft \| none\s+\+1,048 ft \| none\s+yes, KTWC 12-01 23:20Z\s+yes/);
    expect(text).toContain('All 13 answered.');
  });

  it('ranks nothing: no station or source is called better, preferred or fit', async () => {
    for (const saved of [SDAZ, LSPC]) {
      const text = formatDzSetup(await run(saved));
      expect(text).not.toMatch(/\b(best|better|recommend\w*|prefer\w*|should|suitable|unsuitable|fit|unfit|good|poor|default)\b/i);
      expect(text).toContain('Nothing here says which station to use: that is the drop zone\'s choice.');
    }
  });

  it('writes as JSON what it holds: the result survives the round trip whole', async () => {
    for (const saved of [SDAZ, LSPC]) {
      const r = await run(saved);
      expect(JSON.parse(JSON.stringify(r))).toEqual(r);
    }
  });

  it('says none within reach, plainly, when every source answered and there is none', () => {
    const text = formatDzSetup(withCadence(reportCadence([], cadenceWindow(Date.UTC(2026, 11, 2, 1, 14)), 'iem')));
    expect(text).toMatch(/TAFS ISSUED BY NWS[^\n]*\n {2}None within 150 mi\./);
    expect(text).toMatch(/KZZZ\s+0\s+0 of 48\s+IEM/);
  });

  it('never uses an em dash', async () => {
    expect(formatDzSetup(await run(LSPC))).not.toContain(String.fromCharCode(0x2014));
  });
});
