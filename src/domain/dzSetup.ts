/**
 * The setup lookup: which free sources serve a point, for a drop zone
 * setting this dashboard up for its own field (docs/dz-template-plan.md,
 * "The setup command"; the maintainer, 2026-11-30: the setup "should offer
 * user a list of the closest with info about things like differing
 * altitudes, availability of different kinds of data (taf, metar, etc),
 * altitude (including diff from DZ)").
 *
 * It reports what exists and chooses nothing: no station is called better
 * than another. A drop zone picks its reporting station knowing its own
 * terrain and which airport its pilots trust, which no distance settles.
 *
 * Three things here are not what a first reading of the sources suggests,
 * each seen in the answers saved under tests/fixtures/dzSetup/:
 *
 *  - The candidates are the union of two lists. The NWS gridpoint's station
 *    list is not the whole of what reports near a point: at Eloy, Arizona
 *    the nearest reporting station (Coolidge) is in IEM's Arizona network
 *    and not in the gridpoint's list (docs/sdaz-source-survey-2026-11-30.md).
 *  - "Not in the NWS list" is not "not served by the NWS API". The API
 *    answers for some stations by name that its gridpoint list leaves out,
 *    and answers 404 for others, so each listed station is asked by name
 *    and the answer is what the row says.
 *  - A key in NWS's list of TAF locations is three letters with the region's
 *    prefix dropped, so it is not one airport: ADU is Alaska's PADU and HJH
 *    Hawaii's PHJH, and read as "the id without its K" they gave Audubon,
 *    Iowa (KADU) and Hebron, Nebraska (KHJH) a TAF neither has. A TAF is
 *    counted for a station only when the newest product under its code
 *    names that station in its own text (the two products, read
 *    2026-12-02, open "PADU 012324Z" and "PHJH 012342Z").
 *
 * Pure: every function takes answers already fetched and the time as an
 * argument. scripts/dzSetupLookup.ts does the asking.
 */
import { haversineMiles, initialBearingDeg } from './geo';
import { parseSkyGroups } from './normalize';
import { compass, mToFt } from './units';

/* ------------------------------------------------------------------ *
 *  What is asked, and of whom                                         *
 * ------------------------------------------------------------------ */

export interface Pin {
  name: string;
  lat: number;
  lon: number;
}

export interface DzSetupRequest {
  /** The drop zone's name, for the heading only. */
  name: string | null;
  /** The reference point: forecasts, distances and elevation differences
   *  are read at it (docs/dz-template-plan.md, settled 2026-11-30). */
  lat: number;
  lon: number;
  /** Further pins, a second landing area say. Each gets USGS's elevation
   *  and its offset from the reference point, and nothing else: landing
   *  areas a few hundred feet apart share one forecast grid cell. */
  pins: Pin[];
  /** States to ask IEM about beside those the lookup finds itself. */
  states: string[];
  /** The time of the run, passed in so the same answers give the same
   *  result later. */
  nowMs: number;
}

/**
 * The station rule, settled 2026-11-30 (the maintainer: "y start with 5
 * for now"): the nearest five of each kind, plus any other inside a
 * distance, nothing past a cap. The count does the work so that no edge
 * drops a near miss: a fixed 60 mi at Eloy left Tucson's TAF out by
 * 0.7 mi (docs/sdaz-source-survey-2026-11-30.md). The figures choose what
 * is listed and flag nothing, and they are the plan's own, hers to change.
 */
export interface StationRule {
  nearest: number;
  reportsWithinMi: number;
  tafsWithinMi: number;
  maxMi: number;
  /** A station counts as reporting when its newest report is this recent.
   *  A day and not an hour or two, so that a part-time station which
   *  signed off for the night still counts whenever the lookup is run. */
  reportedWithinHours: number;
  /** The span the cadence is measured over. */
  cadenceHours: number;
}

export const STATION_RULE: StationRule = {
  nearest: 5,
  reportsWithinMi: 30,
  tafsWithinMi: 75,
  maxMi: 150,
  reportedWithinHours: 24,
  cadenceHours: 48,
};

const HOUR_MS = 3_600_000;

/** One request's outcome. A failure is kept, with its reason, so the result
 *  can say which source did not answer while the rest still print. */
export type Answer<T = unknown> = { url: string; readAt: string; status: number | null } & (
  | { ok: true; data: T }
  | { ok: false; error: string }
);

export const NWS_API = 'https://api.weather.gov';
export const IEM = 'https://mesonet.agron.iastate.edu';
export const USGS_EPQS = 'https://epqs.nationalmap.gov';

/** api.weather.gov's points endpoint takes four decimals (about 10 m) and
 *  redirects anything finer, so the request is made at four. */
const four = (n: number): string => String(Number(n.toFixed(4)));

const two = (n: number): string => String(n).padStart(2, '0');

/** The span the cadence is measured over: whole clock hours ending at the
 *  top of the current hour, so every hour in it had its full sixty minutes
 *  to hold a report and "hours with a report" counts like with like. */
export function cadenceWindow(nowMs: number, rule: StationRule = STATION_RULE): { startMs: number; endMs: number } {
  const endMs = Math.floor(nowMs / HOUR_MS) * HOUR_MS;
  return { startMs: endMs - rule.cadenceHours * HOUR_MS, endMs };
}

export const dzSetupUrls = {
  point: (p: { lat: number; lon: number }): string => `${NWS_API}/points/${four(p.lat)},${four(p.lon)}`,
  /** One underscore: `NE__ASOS` is Niger's network, not Nebraska's
   *  (docs/dz-template-plan.md, setup step 4). */
  iemNetwork: (state: string): string => `${IEM}/geojson/network/${state}_ASOS.geojson`,
  iemCurrents: (state: string): string => `${IEM}/api/1/currents.json?network=${state}_ASOS`,
  tafLocations: (): string => `${NWS_API}/products/types/TAF/locations`,
  tafNewest: (code: string): string => `${NWS_API}/products?type=TAF&location=${encodeURIComponent(code)}&limit=1`,
  radarStations: (): string => `${NWS_API}/radar/stations?stationType=WSR-88D`,
  elevation: (p: { lat: number; lon: number }): string =>
    `${USGS_EPQS}/v1/json?x=${p.lon}&y=${p.lat}&units=Feet&wkid=4326&includeDate=true`,
  nwsLatest: (id: string): string => `${NWS_API}/stations/${encodeURIComponent(id)}/observations/latest`,
  nwsReports: (id: string, w: { startMs: number; endMs: number }): string =>
    `${NWS_API}/stations/${encodeURIComponent(id)}/observations?start=${encodeURIComponent(new Date(w.startMs).toISOString().slice(0, 19) + 'Z')}&end=${encodeURIComponent(new Date(w.endMs).toISOString().slice(0, 19) + 'Z')}`,
  /** IEM's archive of the reports themselves, routine (3) and special (4),
   *  for several stations at once: the request scripts/surfaceRows.ts
   *  documents, asking for the METAR text. */
  iemReports: (iemIds: readonly string[], w: { startMs: number; endMs: number }): string => {
    const a = new Date(w.startMs);
    const b = new Date(w.endMs);
    const at = (d: Date, n: 1 | 2): string =>
      `year${n}=${d.getUTCFullYear()}&month${n}=${d.getUTCMonth() + 1}&day${n}=${d.getUTCDate()}&hour${n}=${d.getUTCHours()}&minute${n}=${d.getUTCMinutes()}`;
    return `${IEM}/cgi-bin/request/asos.py?${iemIds.map((s) => `station=${encodeURIComponent(s)}`).join('&')}&data=metar&tz=Etc/UTC&format=onlycomma&latlon=no&missing=M&report_type=3&report_type=4&${at(a, 1)}&${at(b, 2)}`;
  },
};

/* ------------------------------------------------------------------ *
 *  The answers, as far as this lookup reads them                      *
 * ------------------------------------------------------------------ */

export interface RawNwsPoint {
  properties?: {
    cwa?: string;
    gridId?: string;
    gridX?: number;
    gridY?: number;
    forecastZone?: string;
    county?: string;
    timeZone?: string;
    radarStation?: string;
    observationStations?: string;
    relativeLocation?: { properties?: { city?: string; state?: string } };
  };
}

export interface RawNwsStationList {
  features?: {
    geometry?: { coordinates?: number[] };
    properties?: {
      stationIdentifier?: string;
      name?: string;
      elevation?: { value?: number | null };
      timeZone?: string;
      provider?: string;
      forecast?: string;
    };
  }[];
}

export interface RawIemNetwork {
  features?: {
    geometry?: { coordinates?: number[] };
    properties?: {
      sid?: string;
      sname?: string;
      elevation?: number | null;
      network?: string;
      online?: boolean;
      state?: string;
      tzname?: string;
      archive_begin?: string | null;
      attributes?: Record<string, string>;
    };
  }[];
}

export interface RawIemNetworkCurrents {
  data?: { station?: string; utc_valid?: string; raw?: string | null }[];
}

export interface RawTafLocations {
  locations?: Record<string, string | null>;
}

export interface RawProductList {
  '@graph'?: { '@id'?: string; issuanceTime?: string; issuingOffice?: string }[];
}

export interface RawProduct {
  productText?: string;
  issuanceTime?: string;
  issuingOffice?: string;
}

export interface RawRadarStations {
  features?: {
    geometry?: { coordinates?: number[] };
    properties?: { id?: string; name?: string; stationType?: string };
  }[];
}

export interface RawEpqs {
  value?: number | string | null;
  resolution?: number;
  attributes?: { AcquisitionDate?: string };
}

export interface RawNwsObservation {
  properties?: { timestamp?: string; rawMessage?: string | null; windSpeed?: { value?: number | null } };
}

export interface RawNwsObservationList {
  features?: RawNwsObservation[];
}

export type SourceKind =
  | 'point'
  | 'nwsStations'
  | 'iemNetwork'
  | 'iemCurrents'
  | 'tafLocations'
  | 'tafNewest'
  | 'tafProduct'
  | 'radarStations'
  | 'elevation'
  | 'nwsLatest'
  | 'nwsReports'
  | 'iemReports';

const obj = (v: unknown): Record<string, unknown> => (v != null && typeof v === 'object' ? (v as Record<string, unknown>) : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const pick = (v: unknown, keys: readonly string[]): Record<string, unknown> => {
  const o = obj(v);
  const out: Record<string, unknown> = {};
  for (const k of keys) if (k in o) out[k] = o[k];
  return out;
};
const slimFeatures = (v: unknown, props: readonly string[]): unknown => ({
  features: arr(obj(v).features).map((f) => ({
    geometry: pick(obj(f).geometry, ['coordinates']),
    properties: pick(obj(f).properties, props),
  })),
});
const slimObservation = (v: unknown): unknown => ({
  properties: pick(obj(v).properties, ['timestamp', 'rawMessage', 'windSpeed']),
});

/**
 * An answer cut down to the fields this lookup reads, in the shape the
 * source sent them and with no record dropped. The radar list is 412 KB
 * for 159 sites because each carries its transmitter's live status, and
 * IEM's currents carry sixty columns a station; the saved answers the
 * tests run on (tests/fixtures/dzSetup/) would be mostly that. Applied to
 * every run, live or replayed, so a result is always built from the same
 * fields the saved answers hold.
 */
export function slimAnswer(kind: SourceKind, data: unknown): unknown {
  switch (kind) {
    case 'point': {
      const p = obj(obj(data).properties);
      return {
        properties: {
          ...pick(p, ['cwa', 'gridId', 'gridX', 'gridY', 'forecastZone', 'county', 'timeZone', 'radarStation', 'observationStations']),
          relativeLocation: { properties: pick(obj(obj(p.relativeLocation).properties), ['city', 'state']) },
        },
      };
    }
    case 'nwsStations':
      return slimFeatures(data, ['stationIdentifier', 'name', 'elevation', 'timeZone', 'provider', 'forecast']);
    case 'iemNetwork':
      return slimFeatures(data, ['sid', 'sname', 'elevation', 'network', 'online', 'state', 'tzname', 'archive_begin', 'attributes']);
    case 'iemCurrents':
      return { data: arr(obj(data).data).map((r) => pick(r, ['station', 'utc_valid', 'raw'])) };
    case 'tafLocations':
      return pick(data, ['locations']);
    case 'tafNewest':
      return { '@graph': arr(obj(data)['@graph']).map((g) => pick(g, ['@id', 'issuanceTime', 'issuingOffice'])) };
    case 'tafProduct':
      return pick(data, ['productText', 'issuanceTime', 'issuingOffice']);
    case 'radarStations':
      return slimFeatures(data, ['id', 'name', 'stationType']);
    case 'elevation':
      return pick(data, ['value', 'resolution', 'attributes']);
    case 'nwsLatest':
      return slimObservation(data);
    case 'nwsReports':
      return { features: arr(obj(data).features).map(slimObservation) };
    case 'iemReports':
      return data;
  }
}

/** A figure this far below any US ground (Death Valley is -282 ft) is
 *  read as no answer. USGS's service is said to give -1,000,000 for a
 *  point it has no data for (from memory of its documentation, not seen
 *  here); what was seen, for a point in London on 2026-12-02, is HTTP 200
 *  with a plain-text "Call failed", which the fetch already reports as a
 *  body that is not JSON. Either way the pin gets no elevation, said. */
const EPQS_NO_DATA_BELOW_FT = -1000;

const IEM_REPORTS_HEADER = 'station,valid,metar';

/**
 * Why an answer that arrived holds nothing to read, or null when it does.
 * A 200 with an empty list is the failure that passes for success: a
 * lookup that listed "no stations near this point" from it would send a
 * drop zone away from sources that exist. So an empty answer is reported
 * as that source failing, in the same place a refused request is.
 */
export function emptyReason(kind: SourceKind, data: unknown): string | null {
  switch (kind) {
    case 'point':
      return (data as RawNwsPoint).properties?.gridId ? null : 'answered without a forecast grid for the point';
    case 'nwsStations':
      return arr((data as RawNwsStationList).features).length ? null : 'answered with no stations';
    case 'iemNetwork':
      return arr((data as RawIemNetwork).features).length ? null : 'answered with no stations';
    case 'iemCurrents':
      return arr((data as RawIemNetworkCurrents).data).length ? null : 'answered with no reports';
    case 'tafLocations':
      return Object.keys((data as RawTafLocations).locations ?? {}).length ? null : 'answered with no TAF locations';
    case 'radarStations':
      return arr((data as RawRadarStations).features).length ? null : 'answered with no radar sites';
    case 'elevation': {
      const v = Number((data as RawEpqs).value);
      return (data as RawEpqs).value != null && Number.isFinite(v) && v > EPQS_NO_DATA_BELOW_FT ? null : 'answered without an elevation for the point';
    }
    case 'iemReports': {
      const text = typeof data === 'string' ? data : '';
      const lines = text.split('\n').filter((l) => l.trim() !== '');
      if (lines[0]?.trim() !== IEM_REPORTS_HEADER) return `answered with something other than its report table (first line: ${JSON.stringify((lines[0] ?? '').slice(0, 60))})`;
      return lines.length > 1 ? null : 'answered with no reports';
    }
    case 'tafProduct':
      return (data as RawProduct).productText ? null : 'answered with no product text';
    // An empty list is an answer here, not a fault: a code with no TAF
    // product, a station with no observation in the span.
    case 'tafNewest':
    case 'nwsLatest':
    case 'nwsReports':
      return null;
  }
}

/** An answer as the lookup keeps it: cut to the fields read, and failed
 *  when it arrived empty. */
export function keptAnswer<T>(kind: SourceKind, answer: Answer): Answer<T> {
  if (!answer.ok) return answer;
  const data = slimAnswer(kind, answer.data);
  const empty = emptyReason(kind, data);
  const { url, readAt, status } = answer;
  return empty ? { url, readAt, status, ok: false, error: empty } : { url, readAt, status, ok: true, data: data as T };
}

/* ------------------------------------------------------------------ *
 *  Candidate stations                                                 *
 * ------------------------------------------------------------------ */

export interface FeedPosition {
  lat: number;
  lon: number;
  elevationFt: number | null;
}

export interface StationCandidate {
  /** The identifier as the NWS list gives it; for a station only IEM
   *  lists, K before IEM's three-character id (how IEM's state networks in
   *  the contiguous US name a station), which the reports' own text then
   *  confirms or not (`idInReports`). */
  id: string;
  name: string;
  /** The position distances are worked from: IEM's where it has the
   *  station, since the NWS list gives many to the whole minute of arc
   *  (Casa Grande as 32.95, -111.76667, a third of a mile from IEM's
   *  32.9549, -111.7668). */
  lat: number;
  lon: number;
  positionFrom: 'iem' | 'nws';
  distanceMi: number;
  bearingDeg: number;
  compass: string;
  /** Each feed's own position and elevation, where it has the station.
   *  Both elevations are kept and neither is called the station's: the two
   *  lists differ by tens of feet for some airports (Offutt 980 ft at IEM
   *  and 1,047 ft in the NWS list, Scottsdale 1,509 and 1,430, read
   *  2026-12-02), and nothing here can say which is right. */
  byFeed: { nws: FeedPosition | null; iem: FeedPosition | null };
  /** In the NWS gridpoint's station list. Null when that list was not read. */
  inNwsList: boolean | null;
  /** The NWS list's `provider`, as given ("ASOS-HFM", "OTHER-MTR", "RAWS"). */
  nwsProvider: string | null;
  /** In IEM's ASOS network for its state. Null when that network was not
   *  read, which is not a no. */
  inIemNetwork: boolean | null;
  iemId: string | null;
  iemNetwork: string | null;
  iemOnline: boolean | null;
  /** IEM marks the station an AWOS (`IS_AWOS`). False means unmarked, not
   *  that it is an ASOS. */
  iemAwosMark: boolean | null;
  /** The first day of IEM's archive for the station. */
  iemArchiveBegin: string | null;
  timeZone: string | null;
  /** Reports METARs, by IEM carrying it in an ASOS network or by the NWS
   *  list's provider naming ASOS, AWOS or METAR. The NWS list also holds
   *  fire-weather and mesonet stations (RAWS, MesoWest), which are sources
   *  too but report no METAR, so they are listed apart and take none of
   *  the five places. */
  metar: boolean;
  /** The newest report IEM's currents held, when read. */
  latestIem: { at: string; raw: string | null } | null;
  /** Whether IEM's currents were read for the station's network. */
  iemCurrentsRead: boolean;
  /** The station's code in NWS's TAF location list, and whether it is a key. */
  tafCode: string;
  tafCodeListed: boolean | null;
  /** IEM's `HASTAF` mark. Null when IEM's network was not read. */
  iemTafMark: boolean | null;
}

const zoneState = (zoneUrl: string | undefined): string | null => {
  const m = /\/([A-Z]{2})[A-Z]\d{3}$/.exec(zoneUrl ?? '');
  return m ? m[1] : null;
};

/** A station's code in NWS's TAF location list: the identifier without its
 *  K. See the header for why a matching key alone is not a TAF. */
export const tafCodeOf = (id: string): string => (/^K[A-Z0-9]{3}$/.test(id) ? id.slice(1) : id);

/** IEM's id for a station the NWS list names, and the other way round.
 *  IEM's networks in the contiguous US drop the K (KCGZ is `CGZ`); the
 *  match is only ever made from a K-id to IEM, since IEM also carries ids
 *  the NWS serves under no K-station (docs/dz-template-plan.md, step 4). */
const iemIdOf = (nwsId: string): string => (/^K[A-Z0-9]{3}$/.test(nwsId) ? nwsId.slice(1) : nwsId);
const idFromIem = (sid: string): string => (sid.length === 3 ? `K${sid}` : sid);

const ft = (m: number | null | undefined): number | null => (typeof m === 'number' && Number.isFinite(m) ? Math.round(mToFt(m)) : null);

const METAR_PROVIDER = /ASOS|AWOS|MTR/i;

/** The states to ask IEM about: the point's own, by its forecast zone
 *  (and its nearest place's, which across a state line can be another),
 *  and that of every station in the NWS list within the rule's reach, read
 *  from each station's forecast zone. A state with a station in reach that
 *  the NWS list does not show is missed by this; `request.states` adds it
 *  by hand. */
export function statesAround(
  request: DzSetupRequest,
  point: Answer<RawNwsPoint>,
  nwsStations: Answer<RawNwsStationList> | null,
  rule: StationRule = STATION_RULE,
): string[] {
  const states = new Set<string>(request.states.map((s) => s.trim().toUpperCase()).filter((s) => /^[A-Z]{2}$/.test(s)));
  if (point.ok) {
    for (const own of [zoneState(point.data.properties?.forecastZone), point.data.properties?.relativeLocation?.properties?.state]) {
      if (own && /^[A-Z]{2}$/.test(own)) states.add(own);
    }
  }
  if (nwsStations?.ok) {
    for (const f of nwsStations.data.features ?? []) {
      const [lon, lat] = f.geometry?.coordinates ?? [];
      const st = zoneState(f.properties?.forecast);
      if (st && typeof lat === 'number' && typeof lon === 'number' && haversineMiles(request.lat, request.lon, lat, lon) <= rule.maxMi) states.add(st);
    }
  }
  return [...states].sort();
}

export interface IemStateAnswers {
  state: string;
  network: Answer<RawIemNetwork>;
  currents: Answer<RawIemNetworkCurrents>;
}

/**
 * Every station either list holds, one row each, nearest first. A station
 * in both is matched from its NWS id to IEM's and carries both feeds'
 * positions.
 */
export function stationCandidates(
  request: DzSetupRequest,
  nwsStations: Answer<RawNwsStationList> | null,
  iem: readonly IemStateAnswers[],
  tafLocations: Answer<RawTafLocations>,
): StationCandidate[] {
  const nwsRead = nwsStations?.ok === true;
  const tafCodes = tafLocations.ok ? new Set(Object.keys(tafLocations.data.locations ?? {})) : null;
  const statesRead = new Set(iem.filter((s) => s.network.ok).map((s) => s.state));

  type IemRow = NonNullable<RawIemNetwork['features']>[number];
  const iemBySid = new Map<string, { row: IemRow; state: string; currentsRead: boolean; latest: { at: string; raw: string | null } | null }>();
  for (const s of iem) {
    if (!s.network.ok) continue;
    const latest = new Map<string, { at: string; raw: string | null }>();
    if (s.currents.ok) for (const r of s.currents.data.data ?? []) if (r.station && r.utc_valid) latest.set(r.station, { at: r.utc_valid, raw: r.raw ?? null });
    for (const row of s.network.data.features ?? []) {
      const sid = row.properties?.sid;
      if (sid && !iemBySid.has(sid)) iemBySid.set(sid, { row, state: s.state, currentsRead: s.currents.ok, latest: latest.get(sid) ?? null });
    }
  }

  const out: StationCandidate[] = [];
  const make = (
    id: string,
    nws: { name: string; pos: FeedPosition; provider: string | null; timeZone: string | null; state: string | null } | null,
    iemHit: { row: IemRow; currentsRead: boolean; latest: { at: string; raw: string | null } | null } | null,
  ): void => {
    const ip = iemHit?.row.properties;
    const [ilon, ilat] = iemHit?.row.geometry?.coordinates ?? [];
    const iemPos: FeedPosition | null = typeof ilat === 'number' && typeof ilon === 'number' ? { lat: ilat, lon: ilon, elevationFt: ft(ip?.elevation) } : null;
    const pos = iemPos ?? nws?.pos;
    if (!pos) return;
    const bearingDeg = initialBearingDeg(request.lat, request.lon, pos.lat, pos.lon);
    const code = tafCodeOf(id);
    out.push({
      id,
      name: nws?.name ?? ip?.sname ?? id,
      lat: pos.lat,
      lon: pos.lon,
      positionFrom: iemPos ? 'iem' : 'nws',
      distanceMi: haversineMiles(request.lat, request.lon, pos.lat, pos.lon),
      bearingDeg,
      compass: compass(bearingDeg),
      byFeed: { nws: nws?.pos ?? null, iem: iemPos },
      inNwsList: nws ? true : nwsRead ? false : null,
      nwsProvider: nws?.provider ?? null,
      // Without a zone the station's state is not known, so "IEM's network
      // for its state was read" cannot be said of it: null, not false.
      inIemNetwork: iemHit ? true : nws?.state && statesRead.has(nws.state) ? false : null,
      iemId: ip?.sid ?? null,
      iemNetwork: ip?.network ?? null,
      iemOnline: ip?.online ?? null,
      iemAwosMark: iemHit ? ip?.attributes?.IS_AWOS === '1' : null,
      iemArchiveBegin: ip?.archive_begin ?? null,
      timeZone: nws?.timeZone ?? ip?.tzname ?? null,
      metar: iemHit != null || METAR_PROVIDER.test(nws?.provider ?? ''),
      latestIem: iemHit?.latest ?? null,
      iemCurrentsRead: iemHit?.currentsRead ?? false,
      tafCode: code,
      tafCodeListed: tafCodes ? tafCodes.has(code) : null,
      iemTafMark: iemHit ? ip?.attributes?.HASTAF === '1' : null,
    });
  };

  const matched = new Set<string>();
  if (nwsStations?.ok) {
    for (const f of nwsStations.data.features ?? []) {
      const p = f.properties;
      const [lon, lat] = f.geometry?.coordinates ?? [];
      if (!p?.stationIdentifier || typeof lat !== 'number' || typeof lon !== 'number') continue;
      const sid = iemIdOf(p.stationIdentifier);
      const hit = iemBySid.get(sid) ?? null;
      if (hit) matched.add(sid);
      make(
        p.stationIdentifier,
        { name: p.name ?? p.stationIdentifier, pos: { lat, lon, elevationFt: ft(p.elevation?.value) }, provider: p.provider || null, timeZone: p.timeZone ?? null, state: zoneState(p.forecast) },
        hit,
      );
    }
  }
  for (const [sid, hit] of iemBySid) if (!matched.has(sid)) make(idFromIem(sid), null, hit);

  return out.sort((a, b) => a.distanceMi - b.distanceMi || a.id.localeCompare(b.id));
}

/* ------------------------------------------------------------------ *
 *  TAFs, confirmed in the product's own text                          *
 * ------------------------------------------------------------------ */

export interface TafCheckAnswers {
  id: string;
  newest: Answer<RawProductList>;
  /** Null when the list named no product to fetch, or was not read. */
  product: Answer<RawProduct> | null;
}

export interface TafCheck {
  /** `yes`: the newest product under the station's code names the station.
   *  `other-station`: it names another (a code shared across regions).
   *  `none`: no product under the code. `not-read`: the check failed, so
   *  the TAF is neither confirmed nor ruled out. */
  state: 'yes' | 'other-station' | 'none' | 'not-read';
  issuedAt: string | null;
  issuingOffice: string | null;
  error: string | null;
}

/** Whether a TAF product's text is this station's: its body opens with the
 *  identifier and the issue time ("KIWA 012320Z"), the anchor `parseTaf`
 *  reads (normalize.ts). */
export const productNamesStation = (text: string, id: string): boolean => new RegExp(`(?:^|\\s)${id}\\s+\\d{6}Z`).test(text);

export function tafCheck(id: string, answers: TafCheckAnswers | undefined): TafCheck {
  if (!answers) return { state: 'not-read', issuedAt: null, issuingOffice: null, error: 'not asked' };
  if (!answers.newest.ok) return { state: 'not-read', issuedAt: null, issuingOffice: null, error: answers.newest.error };
  const first = answers.newest.data['@graph']?.[0];
  if (!first?.['@id']) return { state: 'none', issuedAt: null, issuingOffice: null, error: null };
  const issuedAt = first.issuanceTime ?? null;
  const issuingOffice = first.issuingOffice ?? null;
  if (!answers.product?.ok) return { state: 'not-read', issuedAt, issuingOffice, error: answers.product ? answers.product.error : 'not asked' };
  const mine = productNamesStation(answers.product.data.productText ?? '', id);
  return { state: mine ? 'yes' : 'other-station', issuedAt, issuingOffice, error: null };
}

/** What is known of a TAF for a station the product feed was not asked
 *  about, having neither a code in NWS's list nor IEM's mark: no TAF where
 *  a list that was read says so, and not known where neither was read. A
 *  failed list must not print as "no TAF". */
const unasked = (c: StationCandidate): TafCheck =>
  c.tafCodeListed == null && c.iemTafMark == null
    ? { state: 'not-read', issuedAt: null, issuingOffice: null, error: "neither NWS's TAF list nor IEM's network was read" }
    : { state: 'none', issuedAt: null, issuingOffice: null, error: null };

/** The stations worth asking NWS's product feed about: in reach, and with
 *  a code in the TAF location list or IEM's TAF mark. */
export function tafCandidates(candidates: readonly StationCandidate[], rule: StationRule = STATION_RULE): StationCandidate[] {
  return candidates.filter((c) => c.distanceMi <= rule.maxMi && (c.tafCodeListed === true || c.iemTafMark === true));
}

/* ------------------------------------------------------------------ *
 *  The station rule                                                   *
 * ------------------------------------------------------------------ */

/** The nearest `nearest`, plus any other within `withinMi`, nothing past
 *  `maxMi`. */
export function nearestPlusWithin<T extends { distanceMi: number }>(stations: readonly T[], nearest: number, withinMi: number, maxMi: number): T[] {
  return stations
    .filter((s) => s.distanceMi <= maxMi)
    .sort((a, b) => a.distanceMi - b.distanceMi)
    .filter((s, i) => i < nearest || s.distanceMi <= withinMi);
}

export interface StationSelection {
  reports: StationCandidate[];
  tafs: StationCandidate[];
  /** METAR stations in reach left out because IEM held no report from them
   *  in the last day (or marks them offline, where its currents were not
   *  read), nearest first: printed, so a silent station close by is seen
   *  to have been passed over and why. */
  silent: StationCandidate[];
  /** Stations in the NWS list within reach that report no METAR. */
  otherNws: StationCandidate[];
}

/** Whether a METAR station is known to have gone quiet. Unknown is not
 *  quiet: a station IEM does not carry stays a candidate and is asked by
 *  name. */
function knownSilent(c: StationCandidate, nowMs: number, rule: StationRule): boolean {
  if (c.inIemNetwork !== true) return false;
  if (!c.iemCurrentsRead) return c.iemOnline === false;
  const at = c.latestIem ? Date.parse(c.latestIem.at) : NaN;
  return !Number.isFinite(at) || nowMs - at > rule.reportedWithinHours * HOUR_MS;
}

/** A TAF counts for the rule when the product's text confirmed it, or,
 *  where that check could not be made, when both lists say so: the code is
 *  in NWS's list and IEM marks the station. One list alone is not enough,
 *  as the header's ADU and HJH show. */
const countsAsTaf = (c: StationCandidate, check: TafCheck): boolean =>
  check.state === 'yes' || (check.state === 'not-read' && c.tafCodeListed === true && c.iemTafMark === true);

export function applyStationRule(
  candidates: readonly StationCandidate[],
  tafChecks: ReadonlyMap<string, TafCheck>,
  nowMs: number,
  rule: StationRule = STATION_RULE,
): StationSelection {
  const metar = candidates.filter((c) => c.metar);
  const silent = metar.filter((c) => c.distanceMi <= rule.maxMi && knownSilent(c, nowMs, rule));
  const quiet = new Set(silent.map((c) => c.id));
  const reports = nearestPlusWithin(metar.filter((c) => !quiet.has(c.id)), rule.nearest, rule.reportsWithinMi, rule.maxMi);
  const tafs = nearestPlusWithin(
    candidates.filter((c) => countsAsTaf(c, tafChecks.get(c.id) ?? tafCheck(c.id, undefined))),
    rule.nearest,
    rule.tafsWithinMi,
    rule.maxMi,
  );
  const otherNws = candidates.filter((c) => !c.metar && c.inNwsList === true && c.distanceMi <= rule.maxMi);
  // Only the quiet stations that would otherwise have been listed: nearer
  // than the farthest one listed, or inside the reports distance.
  const farthest = reports.length ? reports[reports.length - 1].distanceMi : rule.reportsWithinMi;
  return { reports, tafs, silent: silent.filter((c) => c.distanceMi <= Math.max(farthest, rule.reportsWithinMi)), otherNws };
}

/* ------------------------------------------------------------------ *
 *  Reporting cadence                                                  *
 * ------------------------------------------------------------------ */

export interface StationReport {
  atMs: number;
  /** The report's text; null where a feed served the reading without it. */
  raw: string | null;
}

/** IEM's archive answer (`station,valid,metar`, times in UTC) as reports
 *  by IEM id. */
export function parseIemReports(csv: string): Map<string, StationReport[]> {
  const out = new Map<string, StationReport[]>();
  for (const line of csv.split('\n').slice(1)) {
    const m = /^([^,]+),(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}),(.*)$/.exec(line.trim());
    if (!m) continue;
    const atMs = Date.UTC(Number(m[2]), Number(m[3]) - 1, Number(m[4]), Number(m[5]), Number(m[6]));
    const raw = m[7].trim();
    const list = out.get(m[1]) ?? [];
    list.push({ atMs, raw: raw && raw !== 'M' ? raw : null });
    out.set(m[1], list);
  }
  return out;
}

/** The NWS API's observation list as reports. Its `rawMessage` is often
 *  empty: for the ASOS stations it serves from the five-minute feed, every
 *  record between the hourly METARs has a reading and no text. */
export function reportsFromNwsObservations(list: RawNwsObservationList): StationReport[] {
  const out: StationReport[] = [];
  for (const f of list.features ?? []) {
    const atMs = Date.parse(f.properties?.timestamp ?? '');
    if (Number.isFinite(atMs)) out.push({ atMs, raw: f.properties?.rawMessage || null });
  }
  return out;
}

export interface Cadence {
  /** Which feed's reports were counted. */
  from: 'iem' | 'nws';
  windowStart: string;
  windowEnd: string;
  count: number;
  /** Minutes past the hour the reports were timed at, commonest first. */
  minutes: { minute: number; count: number }[];
  /** The commonest gap between one report and the next. */
  commonGap: { minutes: number; count: number; ofGaps: number } | null;
  longestGap: { minutes: number; after: string } | null;
  /** Clock hours of the span holding at least one report. */
  hoursWithReports: number;
  hoursInWindow: number;
  /** Hours of the day (UTC) with no report on any day of the span. A gap
   *  at the same hours every day is a station that keeps hours; a gap on
   *  one day only is an outage, and does not show here. */
  silentHoursUtc: number[];
  /** Every hour of the day had a report on at least one day of the span. */
  roundTheClock: boolean;
  /** Reports that came with their text, which the four counts below are of. */
  withText: number;
  /** Reports whose wind group carries a gust (`G`). None in the span does
   *  not show the station cannot report one: gusts need gusty weather. */
  withGust: number;
  /** Reports with a sky group in the body (FEW030, CLR, VV002). */
  withSky: number;
  /** Reports whose remarks carry the temperature to tenths of a degree
   *  (the T group, T02390106). Without it a report's temperature and dew
   *  point are whole degrees Celsius, which is what density altitude and
   *  the dew-point figures then rest on. */
  withTenthsTemp: number;
  /** Reports whose remarks say TSNO: the station has no thunderstorm
   *  information, so its reports never carry TS, and a flag that reads TS
   *  in present weather cannot fire from it. */
  withTsno: number;
}

const iso = (ms: number): string => new Date(ms).toISOString().slice(0, 16) + 'Z';

const GUST_WIND = /^(?:\d{3}|VRB)\d{2,3}G\d{2,3}(?:KT|MPS)$/;
const TENTHS_TEMP = /^T[01]\d{3}(?:[01]\d{3})?$/;

/** What a station's reports of the last two days show of how it reports:
 *  how many, at which minutes, whether round the clock, and which groups
 *  the reports carried. */
export function reportCadence(reports: readonly StationReport[], window: { startMs: number; endMs: number }, from: Cadence['from']): Cadence {
  const byTime = new Map<number, StationReport>();
  for (const r of reports) if (r.atMs >= window.startMs && r.atMs < window.endMs && !byTime.has(r.atMs)) byTime.set(r.atMs, r);
  const kept = [...byTime.values()].sort((a, b) => a.atMs - b.atMs);

  const minuteCounts = new Map<number, number>();
  const hours = new Set<number>();
  const hoursOfDay = new Set<number>();
  for (const r of kept) {
    const d = new Date(r.atMs);
    minuteCounts.set(d.getUTCMinutes(), (minuteCounts.get(d.getUTCMinutes()) ?? 0) + 1);
    hours.add(Math.floor(r.atMs / HOUR_MS));
    hoursOfDay.add(d.getUTCHours());
  }

  const gapCounts = new Map<number, number>();
  let longest: { minutes: number; after: string } | null = null;
  for (let i = 1; i < kept.length; i++) {
    const gap = Math.round((kept[i].atMs - kept[i - 1].atMs) / 60_000);
    gapCounts.set(gap, (gapCounts.get(gap) ?? 0) + 1);
    if (!longest || gap > longest.minutes) longest = { minutes: gap, after: iso(kept[i - 1].atMs) };
  }
  const common = [...gapCounts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0];

  const texts = kept.map((r) => r.raw).filter((t): t is string => !!t);
  const remarks = (t: string): string[] => (t.split(' RMK ')[1] ?? '').split(/\s+/);
  const body = (t: string): string[] => t.split(' RMK ')[0].split(/\s+/);

  const hoursInWindow = Math.round((window.endMs - window.startMs) / HOUR_MS);
  const silentHoursUtc = kept.length ? Array.from({ length: 24 }, (_, h) => h).filter((h) => !hoursOfDay.has(h)) : [];
  return {
    from,
    windowStart: iso(window.startMs),
    windowEnd: iso(window.endMs),
    count: kept.length,
    minutes: [...minuteCounts.entries()].map(([minute, count]) => ({ minute, count })).sort((a, b) => b.count - a.count || a.minute - b.minute),
    commonGap: common ? { minutes: common[0], count: common[1], ofGaps: kept.length - 1 } : null,
    longestGap: longest,
    hoursWithReports: hours.size,
    hoursInWindow,
    silentHoursUtc,
    // A day's worth of hours is needed to say it: a span shorter than a
    // day cannot show a report in every hour of one.
    roundTheClock: kept.length > 0 && hoursInWindow >= 24 && silentHoursUtc.length === 0,
    withText: texts.length,
    withGust: texts.filter((t) => body(t).some((tok) => GUST_WIND.test(tok))).length,
    withSky: texts.filter((t) => parseSkyGroups(t).length > 0).length,
    withTenthsTemp: texts.filter((t) => remarks(t).some((tok) => TENTHS_TEMP.test(tok))).length,
    withTsno: texts.filter((t) => remarks(t).includes('TSNO')).length,
  };
}

/* ------------------------------------------------------------------ *
 *  The result                                                         *
 * ------------------------------------------------------------------ */

export interface DzSetupAnswers {
  request: DzSetupRequest;
  point: Answer<RawNwsPoint>;
  /** Null when not asked: the point's answer is where its address comes from. */
  nwsStations: Answer<RawNwsStationList> | null;
  iem: IemStateAnswers[];
  tafLocations: Answer<RawTafLocations>;
  tafChecks: TafCheckAnswers[];
  radarStations: Answer<RawRadarStations>;
  elevations: { pin: Pin; answer: Answer<RawEpqs> }[];
  /** Each listed station asked of the NWS API by name. */
  nwsByName: { id: string; answer: Answer<RawNwsObservation> }[];
  /** IEM's archive for the listed stations it carries; null when it
   *  carries none of them. */
  iemReports: Answer<string> | null;
  /** The NWS API's observations for listed stations IEM does not carry. */
  nwsReports: { id: string; answer: Answer<RawNwsObservationList> }[];
}

/** What the NWS API said when asked for a station by name. */
export interface NwsByName {
  /** `report`: it answered with an observation. `not-found`: 404, the API
   *  does not serve the station under this name. `not-read`: the request
   *  failed, which says nothing about the station. */
  state: 'report' | 'not-found' | 'not-read';
  at: string | null;
  /** The observation came with the report's text. The app reads the sky
   *  from that text, so a feed that serves the reading without it gives a
   *  wind and no ceiling. */
  hasText: boolean;
  /** The decoded wind speed was a number. */
  hasWind: boolean;
  error: string | null;
}

export interface ListedStation extends StationCandidate {
  listedFor: ('reports' | 'taf')[];
  /** Station elevation less the reference point's, feet, by each feed's
   *  figure for the station. Null without both sides. A report's ceiling
   *  is above the station's ground, not the drop zone's, so this is how
   *  far a reported height is off over the field. */
  elevationDiffFt: { iem: number | null; nws: number | null };
  nwsByName: NwsByName;
  taf: TafCheck;
  cadence: Cadence | null;
  /** Why there is no cadence, when there is none. */
  cadenceError: string | null;
  /** The identifier the station's own reports open with, where one was read. */
  idInReports: string | null;
}

export interface PinResult extends Pin {
  elevationFt: number | null;
  /** The survey date and resolution USGS gives for the figure. */
  acquired: string | null;
  resolutionM: number | null;
  error: string | null;
  /** Offset from the reference point; null for the reference point itself. */
  fromReference: { distanceFt: number; bearingDeg: number; compass: string } | null;
}

export interface RadarSite {
  id: string;
  name: string;
  distanceMi: number;
  bearingDeg: number;
  compass: string;
}

export interface PlaceFacts {
  city: string | null;
  state: string | null;
  office: string | null;
  gridId: string | null;
  gridX: number | null;
  gridY: number | null;
  forecastZone: string | null;
  countyZone: string | null;
  timeZone: string | null;
}

export interface SourceLine {
  name: string;
  url: string | null;
  ok: boolean;
  status: number | null;
  /** What it held, or why it failed. */
  detail: string;
}

export interface DzSetupResult {
  generatedAt: string;
  point: { name: string | null; lat: number; lon: number };
  rule: StationRule;
  /** Null when the points lookup failed. */
  place: PlaceFacts | null;
  radar: {
    /** The site NWS names for the point. */
    nwsChoice: string | null;
    /** WSR-88D sites by distance, nearest first; empty when the list was
     *  not read. */
    nearest: RadarSite[];
    nwsChoiceSite: RadarSite | null;
  };
  pins: PinResult[];
  referenceElevationFt: number | null;
  /** Reporting stations and TAF stations the rule lists, nearest first, a
   *  station in both once. */
  stations: ListedStation[];
  silent: StationCandidate[];
  otherNwsStations: StationCandidate[];
  counts: { nwsList: number | null; iem: { network: string; stations: number | null }[]; tafLocations: number | null; candidatesInReach: number };
  statesAsked: string[];
  sources: SourceLine[];
}

const last = (url: string | undefined): string | null => (url ? url.slice(url.lastIndexOf('/') + 1) || null : null);

const FT_PER_MI = 5280;

function byName(answer: Answer<RawNwsObservation> | undefined): NwsByName {
  if (!answer) return { state: 'not-read', at: null, hasText: false, hasWind: false, error: 'not asked' };
  if (!answer.ok) {
    return answer.status === 404
      ? { state: 'not-found', at: null, hasText: false, hasWind: false, error: null }
      : { state: 'not-read', at: null, hasText: false, hasWind: false, error: answer.error };
  }
  const p = answer.data.properties;
  if (!p?.timestamp) return { state: 'not-read', at: null, hasText: false, hasWind: false, error: 'answered without an observation' };
  return { state: 'report', at: p.timestamp, hasText: !!p.rawMessage, hasWind: typeof p.windSpeed?.value === 'number', error: null };
}

/** The identifier a METAR opens with, past a leading METAR or SPECI. */
const idInReport = (raw: string | null | undefined): string | null => {
  const m = /^(?:(?:METAR|SPECI)\s+)?([A-Z][A-Z0-9]{3})\s/.exec(raw ?? '');
  return m ? m[1] : null;
};

const sourceLine = (name: string, answer: Answer, held: string): SourceLine => ({
  name,
  url: answer.url,
  ok: answer.ok,
  status: answer.status,
  detail: answer.ok ? held : answer.error,
});

/** The selection the answers lead to: what the lookup asks its second
 *  round of requests about, and what the result then lists. One function
 *  for both, so the two cannot disagree. */
export function selectStations(a: Pick<DzSetupAnswers, 'request' | 'nwsStations' | 'iem' | 'tafLocations' | 'tafChecks'>, rule: StationRule = STATION_RULE): {
  candidates: StationCandidate[];
  tafChecks: Map<string, TafCheck>;
  selection: StationSelection;
  listed: StationCandidate[];
} {
  const candidates = stationCandidates(a.request, a.nwsStations, a.iem, a.tafLocations);
  const asked = new Map(a.tafChecks.map((t) => [t.id, t]));
  const tafChecks = new Map(tafCandidates(candidates, rule).map((c) => [c.id, tafCheck(c.id, asked.get(c.id))]));
  const selection = applyStationRule(candidates, tafChecks, a.request.nowMs, rule);
  const ids = new Set([...selection.reports, ...selection.tafs].map((c) => c.id));
  return { candidates, tafChecks, selection, listed: candidates.filter((c) => ids.has(c.id)) };
}

export function buildDzSetup(a: DzSetupAnswers, rule: StationRule = STATION_RULE): DzSetupResult {
  const { request } = a;
  const window = cadenceWindow(request.nowMs, rule);
  const sources: SourceLine[] = [];

  // The place.
  const pp = a.point.ok ? a.point.data.properties : undefined;
  const place: PlaceFacts | null = pp
    ? {
        city: pp.relativeLocation?.properties?.city ?? null,
        state: pp.relativeLocation?.properties?.state ?? null,
        office: pp.cwa ?? pp.gridId ?? null,
        gridId: pp.gridId ?? null,
        gridX: pp.gridX ?? null,
        gridY: pp.gridY ?? null,
        forecastZone: last(pp.forecastZone),
        countyZone: last(pp.county),
        timeZone: pp.timeZone ?? null,
      }
    : null;
  sources.push(sourceLine('NWS point lookup', a.point, place ? `grid ${place.gridId} ${place.gridX},${place.gridY}` : ''));

  // Stations.
  if (a.nwsStations) sources.push(sourceLine("NWS gridpoint's station list", a.nwsStations, a.nwsStations.ok ? `${a.nwsStations.data.features?.length ?? 0} stations` : ''));
  else sources.push({ name: "NWS gridpoint's station list", url: null, ok: false, status: null, detail: 'not asked: its address comes from the point lookup, which did not answer' });
  for (const s of a.iem) {
    sources.push(sourceLine(`IEM ${s.state}_ASOS network`, s.network, s.network.ok ? `${s.network.data.features?.length ?? 0} stations` : ''));
    sources.push(sourceLine(`IEM ${s.state}_ASOS newest reports`, s.currents, s.currents.ok ? `${s.currents.data.data?.length ?? 0} stations` : ''));
  }
  if (a.iem.length === 0) sources.push({ name: 'IEM ASOS networks', url: null, ok: false, status: null, detail: 'not asked: no state is known for the point (the point lookup did not answer, and none was given)' });
  sources.push(sourceLine('NWS TAF locations', a.tafLocations, a.tafLocations.ok ? `${Object.keys(a.tafLocations.data.locations ?? {}).length} codes` : ''));

  const { candidates, tafChecks, selection, listed } = selectStations(a, rule);

  // TAF checks: one line for all, since a code with no product is an
  // answer and only a request that failed is a fault.
  if (tafChecks.size) {
    const states = [...tafChecks.entries()];
    const failed = states.filter(([, t]) => t.state === 'not-read');
    sources.push({
      name: 'NWS TAF products, by station',
      url: `${NWS_API}/products?type=TAF&location=<code>&limit=1`,
      ok: failed.length === 0,
      status: null,
      detail:
        `${states.length} asked: ${states.filter(([, t]) => t.state === 'yes').length} name the station, ` +
        `${states.filter(([, t]) => t.state === 'other-station').length} name another, ${states.filter(([, t]) => t.state === 'none').length} have no product` +
        (failed.length ? `; not read: ${failed.map(([id, t]) => `${id} (${t.error})`).join(', ')}` : ''),
    });
  }

  // Radar.
  const radarSites: RadarSite[] = a.radarStations.ok
    ? (a.radarStations.data.features ?? [])
        .flatMap((f) => {
          const [lon, lat] = f.geometry?.coordinates ?? [];
          const id = f.properties?.id;
          if (!id || typeof lat !== 'number' || typeof lon !== 'number') return [];
          const bearingDeg = initialBearingDeg(request.lat, request.lon, lat, lon);
          return [{ id, name: f.properties?.name ?? id, distanceMi: haversineMiles(request.lat, request.lon, lat, lon), bearingDeg, compass: compass(bearingDeg) }];
        })
        .sort((x, y) => x.distanceMi - y.distanceMi)
    : [];
  sources.push(sourceLine('NWS radar sites (WSR-88D)', a.radarStations, `${radarSites.length} sites`));
  const nwsChoice = pp?.radarStation ?? null;

  // Pins.
  const pins: PinResult[] = a.elevations.map(({ pin, answer }, i) => {
    sources.push(sourceLine(`USGS elevation, ${pin.name}`, answer, answer.ok ? `${Math.round(Number(answer.data.value))} ft` : ''));
    const bearingDeg = initialBearingDeg(request.lat, request.lon, pin.lat, pin.lon);
    return {
      ...pin,
      elevationFt: answer.ok ? Math.round(Number(answer.data.value)) : null,
      acquired: answer.ok ? answer.data.attributes?.AcquisitionDate ?? null : null,
      resolutionM: answer.ok ? answer.data.resolution ?? null : null,
      error: answer.ok ? null : answer.error,
      fromReference: i === 0 ? null : { distanceFt: Math.round(haversineMiles(request.lat, request.lon, pin.lat, pin.lon) * FT_PER_MI), bearingDeg, compass: compass(bearingDeg) },
    };
  });
  const referenceElevationFt = pins[0]?.elevationFt ?? null;

  // The listed stations, each with what the second round of requests said.
  const named = new Map(a.nwsByName.map((n) => [n.id, n.answer]));
  const iemReports = a.iemReports?.ok ? parseIemReports(a.iemReports.data) : null;
  const nwsReports = new Map(a.nwsReports.map((n) => [n.id, n.answer]));
  const reportIds = new Set(selection.reports.map((c) => c.id));
  const tafIds = new Set(selection.tafs.map((c) => c.id));

  const diff = (stationFt: number | null | undefined): number | null => (stationFt != null && referenceElevationFt != null ? stationFt - referenceElevationFt : null);
  const stations: ListedStation[] = listed.map((c) => {
    let cadence: Cadence | null = null;
    let cadenceError: string | null = null;
    let sample: string | null = c.latestIem?.raw ?? null;
    if (c.iemId && c.inIemNetwork) {
      if (!a.iemReports) cadenceError = 'not asked';
      else if (!iemReports) cadenceError = a.iemReports.ok ? 'not read' : a.iemReports.error;
      else {
        const reports = iemReports.get(c.iemId) ?? [];
        cadence = reportCadence(reports, window, 'iem');
        sample = sample ?? reports.find((r) => r.raw)?.raw ?? null;
      }
    } else {
      const ans = nwsReports.get(c.id);
      if (!ans) cadenceError = 'not asked';
      else if (!ans.ok) cadenceError = ans.error;
      else {
        const reports = reportsFromNwsObservations(ans.data);
        cadence = reportCadence(reports, window, 'nws');
        sample = reports.find((r) => r.raw)?.raw ?? null;
      }
    }
    return {
      ...c,
      listedFor: [...(reportIds.has(c.id) ? (['reports'] as const) : []), ...(tafIds.has(c.id) ? (['taf'] as const) : [])],
      elevationDiffFt: { iem: diff(c.byFeed.iem?.elevationFt), nws: diff(c.byFeed.nws?.elevationFt) },
      nwsByName: byName(named.get(c.id)),
      taf: tafChecks.get(c.id) ?? unasked(c),
      cadence,
      cadenceError,
      idInReports: idInReport(sample),
    };
  });

  if (stations.length) {
    const failed = stations.filter((s) => s.nwsByName.state === 'not-read');
    sources.push({
      name: 'NWS API, each listed station by name',
      url: `${NWS_API}/stations/<id>/observations/latest`,
      ok: failed.length === 0,
      status: null,
      detail:
        `${stations.length} asked: ${stations.filter((s) => s.nwsByName.state === 'report').length} answered with an observation, ` +
        `${stations.filter((s) => s.nwsByName.state === 'not-found').length} answered 404` +
        (failed.length ? `; not read: ${failed.map((s) => `${s.id} (${s.nwsByName.error})`).join(', ')}` : ''),
    });
  }
  if (a.iemReports) {
    sources.push(sourceLine(`IEM report archive, ${rule.cadenceHours} hours`, a.iemReports, iemReports ? `${[...iemReports.values()].reduce((n, r) => n + r.length, 0)} reports from ${iemReports.size} stations` : ''));
  }
  for (const n of a.nwsReports) sources.push(sourceLine(`NWS observations, ${n.id}, ${rule.cadenceHours} hours`, n.answer, n.answer.ok ? `${n.answer.data.features?.length ?? 0} observations` : ''));

  return {
    generatedAt: new Date(request.nowMs).toISOString(),
    point: { name: request.name, lat: request.lat, lon: request.lon },
    rule,
    place,
    radar: { nwsChoice, nearest: radarSites.slice(0, 3), nwsChoiceSite: radarSites.find((r) => r.id === nwsChoice) ?? null },
    pins,
    referenceElevationFt,
    stations,
    silent: selection.silent,
    otherNwsStations: selection.otherNws,
    counts: {
      nwsList: a.nwsStations?.ok ? a.nwsStations.data.features?.length ?? 0 : null,
      iem: a.iem.map((s) => ({ network: `${s.state}_ASOS`, stations: s.network.ok ? s.network.data.features?.length ?? 0 : null })),
      tafLocations: a.tafLocations.ok ? Object.keys(a.tafLocations.data.locations ?? {}).length : null,
      candidatesInReach: candidates.filter((c) => c.distanceMi <= rule.maxMi).length,
    },
    statesAsked: a.iem.map((s) => s.state),
    sources,
  };
}

/* ------------------------------------------------------------------ *
 *  The table a person reads                                           *
 * ------------------------------------------------------------------ */

const num = (n: number): string => Math.round(n).toLocaleString('en-US');
const signed = (n: number): string => `${n > 0 ? '+' : n < 0 ? '-' : ''}${num(Math.abs(n))}`;
const deg = (d: number): string => `${String(Math.round(d) % 360).padStart(3, '0')}°`;
const clock = (isoTime: string | null): string => {
  const ms = Date.parse(isoTime ?? '');
  if (!Number.isFinite(ms)) return 'none';
  const d = new Date(ms);
  return `${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}Z`;
};

function table(headers: readonly string[], rows: readonly (readonly string[])[]): string[] {
  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)));
  const line = (cells: readonly string[]): string => `  ${cells.map((c, i) => c.padEnd(widths[i])).join('  ')}`.trimEnd();
  return [line(headers), line(widths.map((w) => '-'.repeat(w))), ...rows.map(line)];
}

const iemWords = (s: StationCandidate): string => (s.inIemNetwork === true ? `${s.iemNetwork ?? 'yes'} as ${s.iemId}` : s.inIemNetwork === false ? 'no' : 'not read');
const nwsListWords = (s: StationCandidate): string => (s.inNwsList === true ? 'yes' : s.inNwsList === false ? 'no' : 'not read');

/** Two feeds' figures side by side, IEM's first, so neither is dropped. */
const pair = (iemFt: number | null | undefined, nwsFt: number | null | undefined, show: (n: number) => string): string =>
  `${iemFt != null ? `${show(iemFt)} ft` : 'none'} | ${nwsFt != null ? `${show(nwsFt)} ft` : 'none'}`;

const byNameWords = (n: NwsByName): string =>
  n.state === 'report'
    ? `${clock(n.at)}, ${n.hasText ? 'with text' : 'no text'}, ${n.hasWind ? 'wind' : 'no wind'}`
    : n.state === 'not-found'
      ? '404'
      : `not read (${n.error})`;

const tafWords = (s: ListedStation): string => {
  switch (s.taf.state) {
    case 'yes':
      return `yes, ${s.taf.issuingOffice ?? 'office not given'} ${clock(s.taf.issuedAt)}`;
    case 'other-station':
      return `no (${s.tafCode} is another station's, ${s.taf.issuingOffice ?? '?'})`;
    case 'none':
      return 'no';
    case 'not-read':
      return s.tafCodeListed && s.iemTafMark ? `listed by NWS and IEM; product not read (${s.taf.error})` : `not read (${s.taf.error})`;
  }
};

const typeWords = (s: StationCandidate): string => [s.nwsProvider ? `NWS: ${s.nwsProvider}` : null, s.iemAwosMark ? 'IEM: AWOS' : null].filter(Boolean).join('; ') || 'not given';

const hourRanges = (hours: readonly number[]): string => {
  const out: string[] = [];
  for (let i = 0; i < hours.length; i++) {
    let j = i;
    while (j + 1 < hours.length && hours[j + 1] === hours[j] + 1) j++;
    out.push(i === j ? `${two(hours[i])}Z` : `${two(hours[i])}-${two(hours[j])}Z`);
    i = j;
  }
  return out.join(', ');
};

const MINUTES_SHOWN = 4;

function cadenceRow(s: ListedStation): string[] {
  const c = s.cadence;
  if (!c) return [s.id, `not read (${s.cadenceError})`, '', '', '', '', '', '', '', ''];
  if (c.count === 0) return [s.id, '0', '', '', `0 of ${c.hoursInWindow}`, '', '', '', '', c.from === 'iem' ? 'IEM' : 'NWS'];
  const shown = c.minutes.slice(0, MINUTES_SHOWN).map((m) => `:${two(m.minute)} x${m.count}`);
  const rest = c.minutes.slice(MINUTES_SHOWN);
  if (rest.length) shown.push(`${rest.length} other minutes x${rest.reduce((n, m) => n + m.count, 0)}`);
  const of = (n: number): string => (c.withText ? `${n} of ${c.withText}` : 'no text');
  return [
    s.id,
    String(c.count),
    shown.join(', '),
    c.commonGap ? `${c.commonGap.minutes} min (${c.commonGap.count} of ${c.commonGap.ofGaps})` : 'none',
    `${c.hoursWithReports} of ${c.hoursInWindow}` + (c.roundTheClock ? '' : c.silentHoursUtc.length ? `; none at ${hourRanges(c.silentHoursUtc)}` : ''),
    of(c.withGust),
    of(c.withSky),
    of(c.withTenthsTemp),
    of(c.withTsno),
    c.from === 'iem' ? 'IEM' : 'NWS',
  ];
}

/** The result as text for a terminal. It states what each source held and
 *  ranks nothing. */
export function formatDzSetup(r: DzSetupResult): string {
  const out: string[] = [];
  const rule = r.rule;
  out.push(`Free data sources for ${r.point.name ? `${r.point.name}, ` : ''}${r.point.lat}, ${r.point.lon}`);
  out.push(`Read ${r.generatedAt.slice(0, 16)}Z. Distances and bearings are from the reference point; elevation differences are station less reference point.`);
  out.push('');

  out.push('PLACE (api.weather.gov, the point lookup)');
  if (r.place) {
    const p = r.place;
    out.push(`  Nearest place       ${p.city ?? 'not given'}${p.state ? `, ${p.state}` : ''}`);
    out.push(`  Forecast office     ${p.office ?? 'not given'}; forecast grid ${p.gridId ?? '?'} ${p.gridX ?? '?'},${p.gridY ?? '?'}`);
    out.push(`  Forecast zone       ${p.forecastZone ?? 'not given'} (county zone ${p.countyZone ?? 'not given'})`);
    out.push(`  Time zone           ${p.timeZone ?? 'not given'}`);
  } else out.push('  Not read: the point lookup did not answer (see SOURCES).');
  const site = r.radar.nwsChoiceSite;
  out.push(
    `  Radar, NWS's choice ${r.radar.nwsChoice ?? 'not read'}` +
      (site ? ` (${site.name}), ${site.distanceMi.toFixed(1)} mi ${site.compass}` : r.radar.nwsChoice ? ' (distance not read: not in the radar list read)' : ''),
  );
  out.push(
    `  Radar, by distance  ${r.radar.nearest.length ? r.radar.nearest.map((s) => `${s.id} ${s.distanceMi.toFixed(1)} mi ${s.compass}`).join('; ') : 'not read'}` +
      (r.radar.nearest.length && r.radar.nwsChoice && r.radar.nearest[0].id !== r.radar.nwsChoice ? ` (NWS's choice is not the nearest by distance)` : ''),
  );
  out.push('');

  out.push('PINS AND ELEVATION (USGS Elevation Point Query Service)');
  out.push(
    ...table(
      ['Pin', 'Latitude', 'Longitude', 'Elevation', 'Survey', 'From the reference point'],
      r.pins.map((p) => [
        p.name,
        String(p.lat),
        String(p.lon),
        p.elevationFt != null ? `${num(p.elevationFt)} ft` : `not read (${p.error})`,
        p.elevationFt != null ? `${p.resolutionM != null ? `${p.resolutionM} m data` : 'resolution not given'}, ${p.acquired ?? 'date not given'}` : '',
        p.fromReference
          ? `${num(p.fromReference.distanceFt)} ft ${p.fromReference.compass}` +
            (p.elevationFt != null && r.referenceElevationFt != null ? `, ${signed(p.elevationFt - r.referenceElevationFt)} ft` : '')
          : 'the reference point',
      ]),
    ),
  );
  out.push('');

  // "None" is only a finding when every source answered; otherwise it is
  // a gap, and the line says where to look.
  const noneWords = r.sources.some((s) => !s.ok) ? '  None found, with sources not read: see SOURCES for what did not answer.' : `  None within ${rule.maxMi} mi.`;
  const reports = r.stations.filter((s) => s.listedFor.includes('reports'));
  const tafs = r.stations.filter((s) => s.listedFor.includes('taf'));
  const WHERE = ['Station', 'Name', 'Distance', 'Bearing', 'Elevation, IEM | NWS list', 'vs point, IEM | NWS list'];
  const whereCells = (s: ListedStation): string[] => [
    s.id,
    s.name,
    `${s.distanceMi.toFixed(1)} mi`,
    `${s.compass} ${deg(s.bearingDeg)}`,
    pair(s.byFeed.iem?.elevationFt, s.byFeed.nws?.elevationFt, num),
    r.referenceElevationFt != null ? pair(s.elevationDiffFt.iem, s.elevationDiffFt.nws, signed) : 'not known: the point has no elevation',
  ];

  out.push(`REPORTING STATIONS (METAR): the nearest ${rule.nearest}, and any other within ${rule.reportsWithinMi} mi; none past ${rule.maxMi} mi`);
  if (reports.length) {
    out.push(...table(WHERE, reports.map(whereCells)));
    out.push('');
    out.push('  Which feed serves each:');
    out.push(
      ...table(
        ['Station', 'IEM network', 'IEM archive from', 'Newest at IEM', 'In the NWS list', 'NWS API, asked by name', 'NWS TAF', 'Type, as labelled'],
        reports.map((s) => [
          s.id,
          iemWords(s),
          s.iemArchiveBegin ?? (s.inIemNetwork ? 'not given' : ''),
          s.inIemNetwork ? (s.iemCurrentsRead ? clock(s.latestIem?.at ?? null) : 'not read') : '',
          nwsListWords(s),
          byNameWords(s.nwsByName),
          tafWords(s),
          typeWords(s),
        ]),
      ),
    );
  } else out.push(noneWords);
  out.push('');

  out.push(`HOW EACH REPORTS: the ${rule.cadenceHours} hours to ${r.stations.find((s) => s.cadence)?.cadence?.windowEnd ?? 'the last whole hour'} (hours are UTC)`);
  if (r.stations.length) {
    out.push(
      ...table(
        ['Station', 'Reports', 'Minutes past the hour', 'Commonest gap', 'Hours with a report', 'Gust group', 'Sky group', 'Tenths temp (T)', 'TSNO', 'From'],
        r.stations.map(cadenceRow),
      ),
    );
    out.push('  A gust group in none of the reports does not show a station cannot report one: gusts need gusty weather.');
    out.push('  TSNO in a report means the station has no thunderstorm information, so its reports never carry TS.');
  } else out.push('  No station listed.');
  out.push('');

  out.push(`TAFS ISSUED BY NWS: the nearest ${rule.nearest}, and any other within ${rule.tafsWithinMi} mi; none past ${rule.maxMi} mi`);
  if (tafs.length) {
    out.push(
      ...table(
        [...WHERE, 'TAF, newest product', 'IEM TAF mark'],
        tafs.map((s) => [...whereCells(s), tafWords(s), s.iemTafMark == null ? 'not read' : s.iemTafMark ? 'yes' : 'no']),
      ),
    );
  } else out.push(noneWords);
  out.push('  A TAF issued by someone other than NWS (a military field\'s) is not in NWS\'s product feed and was not looked for.');
  out.push('');

  const mismatched = r.stations.filter((s) => s.idInReports && s.idInReports !== s.id);
  if (mismatched.length) {
    out.push('IDENTIFIERS THE REPORTS THEMSELVES USE, where they differ from the one listed');
    for (const s of mismatched) out.push(`  ${s.id}: its reports open with ${s.idInReports}`);
    out.push('');
  }

  const both = r.stations.filter((s) => s.byFeed.nws && s.byFeed.iem);
  if (both.length) {
    out.push('HOW FAR APART THE TWO FEEDS PUT A STATION (distances above use IEM\'s position where it has one)');
    out.push(
      `  ${both
        .map((s) => {
          const n = s.byFeed.nws as FeedPosition;
          const i = s.byFeed.iem as FeedPosition;
          return `${s.id} ${haversineMiles(n.lat, n.lon, i.lat, i.lon).toFixed(2)} mi`;
        })
        .join('; ')}`,
    );
    out.push('');
  }

  if (r.silent.length) {
    out.push(`NOT LISTED: METAR stations with no report at IEM in the last ${rule.reportedWithinHours} hours`);
    out.push(
      ...table(
        ['Station', 'Name', 'Distance', 'Newest at IEM', 'IEM online'],
        r.silent.map((s) => [s.id, s.name, `${s.distanceMi.toFixed(1)} mi ${s.compass}`, s.iemCurrentsRead ? clock(s.latestIem?.at ?? null) : 'not read', s.iemOnline == null ? 'not given' : s.iemOnline ? 'yes' : 'no']),
      ),
    );
    out.push('');
  }

  if (r.otherNwsStations.length) {
    out.push(`OTHER STATIONS IN THE NWS LIST within ${rule.maxMi} mi (no METAR; the provider is as NWS labels it)`);
    out.push(
      ...table(
        ['Station', 'Name', 'Provider', 'Distance', 'Bearing', 'Elevation', 'vs point'],
        r.otherNwsStations.map((s) => [
          s.id,
          s.name,
          s.nwsProvider ?? 'not given',
          `${s.distanceMi.toFixed(1)} mi`,
          `${s.compass} ${deg(s.bearingDeg)}`,
          s.byFeed.nws?.elevationFt != null ? `${num(s.byFeed.nws.elevationFt)} ft` : 'not given',
          s.byFeed.nws?.elevationFt != null && r.referenceElevationFt != null ? `${signed(s.byFeed.nws.elevationFt - r.referenceElevationFt)} ft` : 'not known',
        ]),
      ),
    );
    out.push('');
  }

  out.push('SOURCES');
  out.push(...table(['Source', 'Answer', 'Held, or why not'], r.sources.map((s) => [s.name, s.ok ? 'ok' : 'FAILED', s.detail + (s.status != null && !s.ok && !s.detail.includes(String(s.status)) ? ` (HTTP ${s.status})` : '')])));
  const failed = r.sources.filter((s) => !s.ok);
  out.push(
    failed.length
      ? `  ${failed.length} of ${r.sources.length} did not answer. What rests on them above says "not read", which is not "none".`
      : `  All ${r.sources.length} answered.`,
  );
  out.push('');

  out.push('HOW TO READ THIS');
  out.push(`  Candidates are every station in the NWS gridpoint's list or in IEM's ASOS network for ${r.statesAsked.length ? r.statesAsked.join(', ') : 'no state (none was known)'}: ${r.counts.candidatesInReach} within ${rule.maxMi} mi.`);
  out.push(`  The counts and distances (${rule.nearest}, ${rule.reportsWithinMi} mi, ${rule.tafsWithinMi} mi, ${rule.maxMi} mi) decide what is listed and nothing else. Nothing here says which station to use: that is the drop zone's choice.`);
  out.push('  Not being in the NWS list is not the same as not being served by the NWS API: the "asked by name" column is what the API said for the station.');
  out.push('  A station\'s elevation is given as each feed has it, and the two can differ by tens of feet; a reported ceiling is above the station\'s ground, not the point\'s.');
  out.push('  Not looked for: TAFs from other issuers, the NBM bulletins\' coverage of a station, and networks neither list holds.');
  return out.join('\n');
}
