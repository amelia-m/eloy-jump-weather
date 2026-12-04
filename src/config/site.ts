import { haversineMiles, initialBearingDeg } from '../domain/geo';
import { compass } from '../domain/units';
import { radarImageFraction, type RadarImageGeoref } from '../domain/radarGeo';
import { DZ, DZ_PREVIEW } from './dz';
import type { DzConfig } from './dz/shape';

/**
 * The drop zone's place and stations, as the app reads them: built from the
 * config the build was made for (src/config/dz, the `DZ_CONFIG` environment
 * variable; LSPC's when it is unset). No value of any drop zone is written
 * in this file. Who gave each value, and when, is beside it in the config
 * file (its `source`, `date` and `note` fields). What is written here is
 * the app's own or a product's: the altitudes the winds table shows, and
 * the NWS radar image's georeferencing with the three radars it was
 * measured on (`RADAR_IMAGE_GEOREF`, `RADAR_GEOREF_MEASURED_ON`).
 *
 * The reporting station is rarely on the field, so surface observations
 * are a proxy from there, while gridded forecasts use the drop zone's own
 * coordinates; `METAR_STATION_OFFSET` is the gap the cards state.
 *
 * A config may leave a part out (docs/dz-config-shape.md, "What a missing
 * part means"), so the parts below marked optional can be absent, and a
 * card that reads one says what it shows without it.
 */

export interface SiteConfig {
  /** The drop zone's reference point: used for NWS gridpoint + Open-Meteo
   *  lookups, the distances and the field elevation. */
  dz: {
    name: string;
    /** The FAA's identifier for the field, for display. The name is from
     *  before the config (LSPC's is a local identifier, not an ICAO code);
     *  absent where the config gives the field none. */
    icao?: string;
    /** Whether the field with that identifier is private-use or public: a
     *  private-use field has no Chart Supplement entry of its own. */
    fieldUse?: 'private' | 'public';
    /** Town and state, as the header prints them. */
    town?: string;
    lat: number;
    lon: number;
    elevationFt: number;
    /** Whether this point is itself the landing area. It is unless the
     *  config lists landing areas apart from it, when it is only where the
     *  page reads its forecasts, and no card may draw or call it a landing
     *  area. */
    isLandingArea: boolean;
  };
  /** The drop zone's GPS point: the pin a jump run is flown on, which is
   *  not the landing area (`dz`). The Drift card's jump-run image draws
   *  the bearing through it and marks both. Absent where the config gives
   *  none: the image is then centred on `dz` and says so. Who gave the
   *  point, when, and what was not checked come with it, since the image's
   *  key prints them: a point printed under anyone else's name and date is
   *  not an attributed fact. */
  gpsPin?: { lat: number; lon: number; source: string; date: string; caveat?: string };
  /** Nearest reporting station for METARs. */
  metarStation: {
    id: string; // ICAO
    /** The Iowa Environmental Mesonet's id and network for the same station
     *  (the ICAO id without the K, and the state ASOS network), which its
     *  currents API needs both of. Absent where IEM is not among the
     *  station's feeds. */
    iemId?: string;
    iemNetwork?: string;
    /** The id api.weather.gov serves the station under. Absent where the
     *  NWS API is not among the station's feeds. */
    nwsId?: string;
    name: string;
    lat: number;
    lon: number;
    elevationFt: number;
    /** How often the station usually reports, in minutes: an observed fact
     *  about it, which the "reports overdue" line states (reportAge.ts).
     *  Measured, never assumed, so absent where nobody has measured it,
     *  and then no card can say a report is overdue. */
    reportIntervalMin?: number;
  };
  /** TAF stations near the DZ, in preference order: the card reads the
   *  first whose TAF is current. Empty where no TAF is in reach. A station
   *  whose TAF api.weather.gov does not carry (a military field's) can
   *  still stand first: the card reads it through the TAF relay where one
   *  is set (src/config/tafRelay.ts), asks the NWS feed otherwise in case
   *  that ever changes, and links its TAF on aviationweather.gov
   *  (`AWC_TAF_PRIMARY`, src/config/sources.ts). */
  tafStations: Array<{
    id: string; // ICAO
    name: string;
    lat: number;
    lon: number;
    /** NWS text-product location code (ICAO minus leading "K"). */
    nwsProductLocation: string;
  }>;
  /** NWS WSR-88D radar covering the drop zone. Absent where the config
   *  names none. */
  radarSite?: {
    id: string;
    name: string;
    lat: number;
    lon: number;
  };
  timeZone: string;
}

/**
 * A config's place and stations in the shape the app has always read them
 * in, so the cards, the hooks and the scripts that read `SITE` need not
 * know a config exists. A function of the config and nothing else, so a
 * test can build any drop zone's.
 */
export function siteFrom(config: DzConfig): SiteConfig {
  const { site, stations } = config;
  const station = stations.reporting;
  const iem = station.feeds.find((f) => f.feed === 'iem');
  const nws = station.feeds.find((f) => f.feed === 'nws');
  return {
    dz: {
      name: site.name,
      ...(site.airport ? { icao: site.airport.id, fieldUse: site.airport.use } : {}),
      ...(site.town !== undefined ? { town: site.town } : {}),
      lat: site.referencePoint.lat,
      lon: site.referencePoint.lon,
      elevationFt: site.referencePoint.elevation.ft,
      isLandingArea: site.landingAreas === undefined,
    },
    ...(site.gpsPoint
      ? {
          gpsPin: {
            lat: site.gpsPoint.lat,
            lon: site.gpsPoint.lon,
            source: site.gpsPoint.source,
            date: site.gpsPoint.date,
            ...(site.gpsPoint.caveat !== undefined ? { caveat: site.gpsPoint.caveat } : {}),
          },
        }
      : {}),
    metarStation: {
      id: station.id,
      ...(iem ? { iemId: iem.id, iemNetwork: iem.network } : {}),
      ...(nws ? { nwsId: nws.id } : {}),
      name: station.name,
      lat: station.lat,
      lon: station.lon,
      elevationFt: station.elevationFt,
      ...(station.reportInterval ? { reportIntervalMin: station.reportInterval.minutes } : {}),
    },
    tafStations: (stations.taf?.stations ?? []).map(({ id, name, lat, lon, nwsProductLocation }) => ({ id, name, lat, lon, nwsProductLocation })),
    ...(stations.radar ? { radarSite: { id: stations.radar.id, name: stations.radar.name, lat: stations.radar.lat, lon: stations.radar.lon } } : {}),
    timeZone: site.timeZone,
  };
}

export const SITE: SiteConfig = siteFrom(DZ);

/** Whether the reporting station is read from both feeds. The Data health
 *  chip and the source log say how the other feed's report compared only
 *  then: for a station one feed serves, "IEM had no report" would blame a
 *  feed the page never asks. One constant for every caller, so they cannot
 *  come to differ. */
export const HAS_BOTH_FEEDS: boolean = SITE.metarStation.iemId !== undefined && SITE.metarStation.nwsId !== undefined;

/**
 * Whether what is still typed into the code as LSPC's is this build's own:
 * the sentences that state a fact about LSPC's stations or field, and the
 * write-ups in LSPC's repository that cards link by their paths. True of
 * LSPC's build and of no other until those rows move to the config (scope
 * rows 4, 6 and 7 of docs/task-contract-dz-config.md); a build for any
 * other config is a preview (src/config/dz/preview.ts).
 *
 * Read by the few cards whose typed sentence would give a reason, a
 * measurement or a document that is another place's: each then prints what
 * this build's config supports, or says what it does not hold. Not a way
 * to hide the rest of what is LSPC's on a preview: the line at the head
 * of every page says that part is there.
 */
export const TYPED_FACTS_ARE_OURS: boolean = !DZ_PREVIEW;

/** Whether the config holds a cloud-cover comparison made against the
 *  station this build reads its reports from
 *  (`extras.comparisons.cloudCover`). The Ceiling & sky card quotes the
 *  comparison's figures only then: they are typed in
 *  src/config/cloudComparison.ts as one station's, and beside another
 *  station's name they said it had been measured there. */
export const CLOUD_COVER_COMPARED_HERE: boolean = DZ.extras?.comparisons?.cloudCover?.station === SITE.metarStation.id;

/** The research pages the config says this instance has data for
 *  (`extras.researchPages`): the comparisons on them were made against
 *  this build's own station only then. */
export const RESEARCH_PAGES: readonly string[] = DZ.extras?.researchPages ?? [];

/** A station on the Nearby METARs card. */
export interface NearbyStation {
  id: string;
  iemId: string;
  name: string;
}

/**
 * The airports around the drop zone whose METARs a pilot reads beside the
 * reporting station's, for the Pilots tab, the reporting station among
 * them. Each is in the one IEM network named beside them under its IEM id,
 * so one IEM request returns them all, and IEM's record carries each
 * station's position, from which distance and bearing are worked out
 * rather than written in the config. An empty list, and no network, where
 * the config names none.
 */
export function nearbyStationsFrom(config: DzConfig): { stations: readonly NearbyStation[]; network: string | undefined } {
  const nearby = config.stations.nearby;
  return { stations: (nearby?.stations ?? []).map(({ id, iemId, name }) => ({ id, iemId, name })), network: nearby?.iemNetwork };
}
const NEARBY = nearbyStationsFrom(DZ);
export const NEARBY_METAR_STATIONS: readonly NearbyStation[] = NEARBY.stations;
export const NEARBY_METAR_NETWORK: string | undefined = NEARBY.network;

/** The RIDGE "standard" loop's size in pixels (naturalWidth and
 *  naturalHeight 600 and 550 in the live page, 2026-10-17). The card gives
 *  the image these as its width and height so the browser keeps the box at
 *  this shape before the lazily loaded GIF arrives; without them the box sat
 *  60 px tall and the drop-zone ring floated in it, away from where it lands. */
export const RADAR_IMAGE_PX = { width: 600, height: 550 } as const;

/**
 * Georeferencing of the NWS RIDGE "standard" radar image the Radar card shows.
 *
 * **Measured, not published.** NWS serves no world file, `.aux.xml` or bbox
 * alongside these GIFs (`/ridge/standard/` contains GIFs and nothing else),
 * and radar.weather.gov's own viewer treats the file as an ungeoreferenced
 * picture. These figures come from registering the image against county
 * boundary geometry fetched from `api.weather.gov/zones/county/...`:
 * projecting 11,000 authoritative boundary vertices into the image and fitting
 * the transform that puts them on the drawn lines.
 *
 * Measured 2026-09-22 against KOAX, and cross-checked on KUEX and KDMX so the
 * figures describe the product rather than one image:
 *
 * | site | bbox span | centre lon − radar | centre lat − radar |
 * |------|-----------|--------------------|--------------------|
 * | KOAX | 4.286°    | +0.001°            | +0.061°            |
 * | KUEX | 4.288°    | +0.001°            | +0.059°            |
 * | KDMX | 4.288°    | +0.001°            | +0.060°            |
 *
 * All three registered at a median residual of 0 px (90th percentile 1 px)
 * under an equirectangular model; Mercator and azimuthal-equidistant models
 * fitted an order of magnitude worse, and forcing the bbox to be centred on
 * the radar — the obvious assumption — was off by a median of 2 px and 8 px at
 * the 90th percentile. Hence `centreLatOffsetDeg`: the image is centred on the
 * radar in longitude but not in latitude.
 *
 * Nothing upstream promises these will hold. If NWS changes the product the
 * marker moves silently, so `docs/open-questions.md` carries the method for
 * re-measuring it.
 */
export const RADAR_IMAGE_GEOREF: RadarImageGeoref = {
  spanDeg: 4.287,
  centreLatOffsetDeg: 0.0603,
  // The image carries a 24 px NWS header bar and a 24 px colour-scale and
  // timestamp bar, both drawn over the map.
  barTopFrac: 24 / RADAR_IMAGE_PX.height,
  barBottomFrac: 1 - 24 / RADAR_IMAGE_PX.height,
};

/** The radars whose images the figures above were measured on. The Radar
 *  card says its mark's place was measured only for one of these; for any
 *  other radar it says in view that the place has not been checked on that
 *  radar's image (all three are near 41 N, and nothing upstream says the
 *  product is drawn the same way elsewhere). */
export const RADAR_GEOREF_MEASURED_ON: readonly string[] = ['KOAX', 'KUEX', 'KDMX'];

/** Whether the mark's place was measured on this build's radar's image. */
export const RADAR_GEOREF_MEASURED_HERE: boolean = SITE.radarSite !== undefined && RADAR_GEOREF_MEASURED_ON.includes(SITE.radarSite.id);

/** Where the drop zone falls inside the radar loop image, as fractions of its
 *  width and height — null if it is not on the visible map. Derived from the
 *  DZ and radar coordinates above rather than written down as a pixel offset,
 *  so a correction to either moves the marker with it. Null, too, where the
 *  config names no radar: there is then no image to mark. */
export const DZ_ON_RADAR_IMAGE = SITE.radarSite
  ? radarImageFraction(SITE.dz.lat, SITE.dz.lon, { lat: SITE.radarSite.lat, lon: SITE.radarSite.lon }, RADAR_IMAGE_GEOREF)
  : null;

export { WINDS_ALOFT_LEVELS_AGL } from './windsAloftLevels';

/** How far a point lies from the drop zone, and in which direction. */
export interface DzOffset {
  distanceMi: number;
  bearingDeg: number;
  /** Compass label for `bearingDeg`, e.g. "ENE". */
  compass: string;
}

/** Great-circle offset of any point from the DZ. Derived rather than written
 *  down: the config's coordinates are the single source of truth, so a
 *  station that moves or a correction to its position cannot leave a stale
 *  mileage behind in the config. */
export function offsetFromDz(lat: number, lon: number): DzOffset {
  const bearingDeg = initialBearingDeg(SITE.dz.lat, SITE.dz.lon, lat, lon);
  return {
    distanceMi: haversineMiles(SITE.dz.lat, SITE.dz.lon, lat, lon),
    bearingDeg,
    compass: compass(bearingDeg),
  };
}

/** Offset of the reporting station from the DZ. Surface observations are a
 *  proxy from there, so the UI states the gap. */
export const METAR_STATION_OFFSET: DzOffset = offsetFromDz(
  SITE.metarStation.lat,
  SITE.metarStation.lon,
);

/** Whether an offset is too small to state as a distance: it rounds to no
 *  miles, as the cards print it. A drop zone on an airport with its own
 *  station is common, and the two points are then the same or nearly. */
export const atTheField = (offset: DzOffset): boolean => Math.round(offset.distanceMi) === 0;

/**
 * Where a station is from the drop zone, as a card prints it: the whole
 * miles and the compass point with the caller's own words round them
 * ("about 11 mi ENE of the drop zone", "~11 mi ENE of the DZ"), or "at the
 * field" where the distance rounds to nothing. No compass point then: for
 * the same point the bearing works out as 0, and a card read "0 mi N of
 * the DZ" and "not from the field" for a station on the field (the review
 * of 2026-12-02).
 */
export function stationWhere(lead: string, of: string, offset: DzOffset = METAR_STATION_OFFSET): string {
  return atTheField(offset) ? 'at the drop zone' : `${lead}${Math.round(offset.distanceMi)} mi ${offset.compass} of ${of}`;
}

/** Where the observations are taken, as the banner says it: a limit on
 *  every reading on the page, so the full note and the short line both
 *  carry it (the maintainer, 2026-11-24: in plain view, not in a fold). A
 *  station on the field is said to be at the drop zone, with no "not at the drop zone":
 *  that caveat is for weighing a gap, and it was printed, with a made-up
 *  "0 mi N", for a station that had none (the review of 2026-12-02). */
export function stationSentence(offset: DzOffset = METAR_STATION_OFFSET): string {
  if (atTheField(offset)) return `Observations are from ${SITE.metarStation.id}, at the drop zone`;
  // "Not at the drop zone", not "not from the field" (the maintainer,
  // 2026-12-04), and the distance without "of the drop zone", which would
  // name it twice in one clause.
  return `Observations are from ${SITE.metarStation.id}, about ${Math.round(offset.distanceMi)} mi ${offset.compass}, not at the drop zone`;
}

/** The deployed site's main address: where the Share page's link and its QR
 *  code lead (src/config/share.ts), the one host page views are counted on
 *  (src/config/pageCount.ts) and the site the live-site check loads. From
 *  the config and not read from the page's own location: a local or preview
 *  build must still print and encode the address a reader can open. Its
 *  path is the build's default base (vite.config.ts; a test holds the two).
 *  Absent where the config gives none: an instance that is deployed
 *  nowhere has no address to print. And no instance prints or encodes
 *  another's: the Share page draws the committed QR code only where it is
 *  the code of this address (src/config/share.ts, `SHARE_CODE_IS_OURS`),
 *  and views are counted only at this config's own count address
 *  (src/config/pageCount.ts). */
export const SITE_URL: string | undefined = DZ.page?.url;

/**
 * Where an instance's source lives, and the links made from it. A function
 * of the config's address so a test can hand it any:
 *
 * - no address: no link of any kind;
 * - a trailing slash is taken off, since every link adds its own (with it
 *   the new-issue link read "project//issues/new");
 * - `blob/main/<path>` and `issues/new` are GitHub's shapes, so they are
 *   made only for an address on github.com. Another forge gets the plain
 *   address and nothing shaped for a site it is not.
 */
export function repoLinksFrom(repoUrl: string | undefined): {
  /** The repository's address, without a trailing slash. */
  url: string | undefined;
  /** Whether it is on github.com. */
  github: boolean;
  /** A file as GitHub shows it on main, or nothing where that is not
   *  known to work. */
  doc: (path: string) => string | undefined;
} {
  if (repoUrl === undefined) return { url: undefined, github: false, doc: () => undefined };
  const url = repoUrl.replace(/\/+$/, '');
  const github = new URL(url).hostname === 'github.com';
  return { url, github, doc: (path) => (github ? `${url}/blob/main/${path}` : undefined) };
}
const REPO = repoLinksFrom(DZ.page?.repoUrl);

/** Where this instance's source lives. The citations page sends a
 *  reviewer's answers there as a new issue where it is on GitHub. Absent
 *  where the config gives none. */
export const REPO_URL: string | undefined = REPO.url;

/** Whether the repository is on GitHub: the citations page's new-issue
 *  link and the words "on GitHub" are drawn only then. */
export const REPO_IS_GITHUB: boolean = REPO.github;

/**
 * One of the write-ups a card or page links by its path, as GitHub shows
 * it on main. The paths typed into the code are files of LSPC's
 * repository, so there is an address only on the build they were typed
 * for (`TYPED_FACTS_ARE_OURS`): in another instance's repository the same
 * path opens nothing, or another document. Nothing, too, where the config
 * names no repository or one that is not on GitHub. A caller draws the
 * words as a link only where this gives an address (`DocLink`), so no
 * words are left in the link colour with nowhere to lead.
 */
export const repoDoc = (path: string): string | undefined => (TYPED_FACTS_ARE_OURS ? REPO.doc(path) : undefined);
