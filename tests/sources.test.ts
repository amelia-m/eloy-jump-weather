import { describe, expect, it } from 'vitest';
import { AWC_TAF_PRIMARY, chartSupplementEntry, DATA_SOURCES, OBSERVATION_SOURCES, RADAR_SOURCE, type DataSource } from '../src/config/sources';
import { SITE } from '../src/config/site';
import { itLspc } from './support/lspc';

/* A "Data:" footer label is a promise about where the link lands. Naming a
 * station, product, or section the URL does not actually select is the same
 * defect as a citation naming a SIM section and linking to the contents page:
 * the reader clicks expecting to land on it and has to go hunting instead. */

// The observation's two feeds, the nearest TAF station's page and the radar
// were entries of DATA_SOURCES under these names until 2026-12-02. They are
// lists and optional values of their own now, since a config may give a
// station one feed, no TAF chain or no radar; LSPC's has all four, and they
// are held to the same two rules here.
const entries = [
  ...Object.entries(DATA_SOURCES),
  ['iemObservation', OBSERVATION_SOURCES[0]],
  ['nwsObservation', OBSERVATION_SOURCES[1]],
  ['awcTafPrimary', AWC_TAF_PRIMARY],
  ['radar', RADAR_SOURCE],
].filter(([, source]) => source !== undefined) as Array<[string, DataSource]>;
// A config may leave any of the four out, and a source that is not there
// is not a row below; LSPC's has all four, held once here.

describe('the observation’s feeds as "Data:" links', () => {
  itLspc('are IEM then NWS for LSPC’s station, each named by the id its link selects', () => {
    expect(OBSERVATION_SOURCES.map((s) => s.label)).toEqual(['IEM observation · PMV', 'NWS observation · KPMV']);
    expect(OBSERVATION_SOURCES[0].url).toContain('station=PMV&network=NE_ASOS');
    expect(OBSERVATION_SOURCES[1].url).toContain('/KPMV.html');
  });
});

describe('the Chart Supplement link’s entry', () => {
  itLspc('opens the reporting station’s for a private-use field, and says the field has none', () => {
    expect(chartSupplementEntry({ name: 'A Club', icao: 'NE69', fieldUse: 'private' }, 'KPMV')).toEqual({
      ident: 'KPMV',
      note: 'Plattsmouth (KPMV), the nearest public airport; NE69 is private-use and has no entry.',
    });
  });

  it('opens a public field’s own entry, and does not call it private-use', () => {
    const entry = chartSupplementEntry({ name: 'Sample Municipal', icao: 'E60', fieldUse: 'public' }, 'KP08');
    // "The airport", not the drop zone's name (which is what `name` is):
    // the entry is the field's own (the review of 2026-12-02).
    expect(entry).toEqual({ ident: 'E60', note: 'The entry for the airport E60.' });
    expect(entry.note).not.toContain('Sample Municipal');
  });

  it('with no identifier opens the station’s, and claims nothing about the field', () => {
    const entry = chartSupplementEntry({ name: 'Sample Drop Zone' }, 'KP08');
    expect(entry.ident).toBe('KP08');
    expect(entry.note).toBe('The entry for KP08, where this page’s observations are from.');
    expect(entry.note).not.toMatch(/private|public|nearest|undefined/);
  });
});

describe('DATA_SOURCES', () => {
  itLspc('has LSPC’s four moved sources among the rows: both feeds, the nearest TAF station’s page and the radar', () => {
    expect(entries.map(([key]) => key)).toEqual(expect.arrayContaining(['iemObservation', 'nwsObservation', 'awcTafPrimary', 'radar']));
    expect(entries).toHaveLength(Object.keys(DATA_SOURCES).length + 4);
  });

  it.each(entries)('%s has a label and an https URL', (_key, source) => {
    expect(source.label.trim()).not.toBe('');
    expect(source.url).toMatch(/^https:\/\//);
  });

  it.each(entries)('%s: a station named in the label is selected by the URL', (key, source) => {
    // Every station id this app knows about. A label mentioning one has to be
    // backed by a URL that opens on it — otherwise drop it from the label.
    const stations = [
      SITE.metarStation.id,
      ...(SITE.radarSite ? [SITE.radarSite.id] : []),
      ...SITE.tafStations.map((s) => s.id),
    ];
    for (const id of stations) {
      if (!new RegExp(`\\b${id}\\b`).test(source.label)) continue;
      expect(source.url, `${key} names ${id} but its link does not select it`).toContain(id);
    }
  });

  it('opens the sectional chart centred on the drop zone', () => {
    const url = new URL(DATA_SOURCES.skyvector.url);
    expect(url.hostname).toBe('skyvector.com');
    expect(url.searchParams.get('ll')).toBe(`${SITE.dz.lat},${SITE.dz.lon}`);
    expect(url.searchParams.get('chart')).toBe('301');
  });

  it.each([
    ['adsbTraffic', 'adsb.lol'],
    ['adsbFiTraffic', 'globe.adsb.fi'],
  ] as const)('opens %s over the sectional, centred on the drop zone', (key, host) => {
    const url = new URL(DATA_SOURCES[key].url);
    expect(url.hostname).toBe(host);
    expect(Number(url.searchParams.get('lat'))).toBe(SITE.dz.lat);
    expect(Number(url.searchParams.get('lon'))).toBe(SITE.dz.lon);
    expect(url.searchParams.get('baseMap')).toBe('VFR_Sectional');
    // tar1090 saves a site position in the visitor's storage, so a link
    // carrying one would re-centre their own later visits on Brown's.
    expect(url.searchParams.has('SiteLat')).toBe(false);
    expect(url.searchParams.has('SiteLon')).toBe(false);
  });

  it("opens Mark Schulze's Winds Aloft on the drop zone, not on the reader's own position", () => {
    // His page falls back to the browser's geolocation when the query string
    // has no lat and lon; a reader away from the field then saw their own
    // winds under a link that promised the drop zone's.
    const url = new URL(DATA_SOURCES.markschulze.url);
    expect(Number(url.searchParams.get('lat'))).toBe(SITE.dz.lat);
    expect(Number(url.searchParams.get('lon'))).toBe(SITE.dz.lon);
  });
});
