import { describe, expect, it } from 'vitest';
import { parseDzConfig, withoutNotes } from '../src/config/dz/shape';
import { haversineMiles, initialBearingDeg } from '../src/domain/geo';
import { compass } from '../src/domain/units';
import lspcJson from '../src/config/dz/lspc.json';
import sdazJson from '../src/config/dz/sdaz.json';

/* Skydive Arizona's config (docs/dz-build-brief-2026-12-02.md, lane A,
 * acceptance 3, and lane E, must-fix 7). Two failures to guard.
 *
 * It was written beside LSPC's, by copying LSPC's shape, so one is a value
 * of LSPC's left in it: a page built from it must hold no LSPC word (the
 * contract's acceptance 2), and that starts with the config holding none.
 *
 * The other is a value of its own that drifts from its source with no test
 * to say so. The review of 2026-12-02 reworded a quotation, put one
 * area's name on another's coordinates, took a caveat out and changed an
 * elevation, and every test passed. So each quotation is held here word
 * for word, each area's name to its own coordinates, each caveat a reader
 * needs to its place in a printable field, and each elevation to its
 * figure. A change to any of them is then made twice, by someone who has
 * read the source again. */

const sdaz = parseDzConfig(sdazJson);
const lspc = parseDzConfig(lspcJson);

/** Every string and number in a config, with the path it sits at. Keys are
 *  the shape's and the same in every config, so only values are read. */
function values(v: unknown, path = ''): { path: string; value: string | number }[] {
  if (typeof v === 'string' || typeof v === 'number') return [{ path, value: v }];
  if (Array.isArray(v)) return v.flatMap((x, i) => values(x, `${path}[${i}]`));
  if (typeof v === 'object' && v !== null) return Object.entries(v).flatMap(([k, x]) => values(x, path === '' ? k : `${path}.${k}`));
  return [];
}

/** The contract's written list of LSPC's words (acceptance 2), and the
 *  names, hosts and network that LSPC's own config adds to it. */
const LSPC_WORDS = [
  'KPMV',
  'LSPC',
  'Lincoln',
  'Weeping Water',
  'NE69',
  'Offutt',
  'Plattsmouth',
  "Brown's",
  'Brown’s',
  '1,182',
  '1182',
  'OAX',
  'Nebraska',
  'Omaha',
  'NE_ASOS',
  'America/Chicago',
  'Navigator',
  'Burble',
  'skydivelspc',
  // LSPC's relay host: the maintainer's own name stands in this drop
  // zone's address too, which is hers, so the host is searched and not the name.
  'amelia-m.workers.dev',
];

/** Every station identifier LSPC's config names, on either feed: read from
 *  the config, so a station added there is searched for here. */
const LSPC_STATION_IDS = [
  ...new Set(
    [
      lspc.stations.reporting.id,
      ...lspc.stations.reporting.feeds.map((f) => f.id),
      ...(lspc.stations.nearby?.stations.flatMap((s) => [s.id, s.iemId]) ?? []),
      ...(lspc.stations.taf?.stations.flatMap((s) => [s.id, s.nwsProductLocation]) ?? []),
      lspc.stations.radar?.id ?? '',
      lspc.extras?.relay?.tafStation ?? '',
      lspc.extras?.relay?.nbmStation ?? '',
    ].filter((id) => id !== ''),
  ),
];

/** Nebraska's extent, a little wide (its corners are near 40.0 and 43.0
 *  north, 95.3 and 104.05 west): every one of LSPC's points is inside it and
 *  none of Arizona is. */
const inNebraska = (lat: number, lon: number): boolean => lat > 39.9 && lat < 43.1 && lon > -104.2 && lon < -95.2;

/** What of LSPC's a config holds: words in any string, a station
 *  identifier standing as a whole word, a number that is one of LSPC's
 *  elevations, and a point in Nebraska. */
function lspcValuesIn(config: unknown): string[] {
  const found: string[] = [];
  for (const { path, value } of values(config)) {
    if (typeof value === 'string') {
      for (const word of LSPC_WORDS) {
        if (value.toLowerCase().includes(word.toLowerCase())) found.push(`${path}: "${word}"`);
      }
      for (const id of LSPC_STATION_IDS) {
        if (new RegExp(`(^|[^A-Za-z0-9])${id}([^A-Za-z0-9]|$)`).test(value)) found.push(`${path}: station ${id}`);
      }
    } else if (value === lspc.site.referencePoint.elevation.ft || value === lspc.stations.reporting.elevationFt) {
      found.push(`${path}: elevation ${value}`);
    }
  }
  const points = (v: unknown, path: string): void => {
    if (Array.isArray(v)) v.forEach((x, i) => points(x, `${path}[${i}]`));
    else if (typeof v === 'object' && v !== null) {
      const o = v as Record<string, unknown>;
      if (typeof o.lat === 'number' && typeof o.lon === 'number' && inNebraska(o.lat, o.lon)) found.push(`${path}: a point in Nebraska`);
      for (const [k, x] of Object.entries(o)) points(x, path === '' ? k : `${path}.${k}`);
    }
  };
  points(config, '');
  return found;
}

describe('Skydive Arizona\'s config holds nothing of LSPC\'s', () => {
  it('has no LSPC word, station identifier, elevation or Nebraska point in any value', () => {
    expect(lspcValuesIn(sdazJson)).toEqual([]);
  });

  it('is searched by a search that finds them: LSPC\'s own config, and one planted value of each kind', () => {
    // An empty answer above is a finding only if the search can find.
    const inLspc = lspcValuesIn(lspcJson);
    expect(inLspc).toEqual(
      expect.arrayContaining([
        'site.shortName: "LSPC"',
        'site.airport.id: "NE69"',
        'site.referencePoint: a point in Nebraska',
        'site.referencePoint.elevation.ft: elevation 1182',
        'stations.reporting.id: station KPMV',
        'stations.taf.stations[0].nwsProductLocation: station OFF',
        'stations.radar: a point in Nebraska',
        'extras.relay.url: "amelia-m.workers.dev"',
      ]),
    );
    const planted = (edit: (c: typeof sdazJson) => void): string[] => {
      const copy = JSON.parse(JSON.stringify(sdazJson));
      edit(copy);
      return lspcValuesIn(copy);
    };
    expect(planted((c) => (c.stations.nearby.stations[1].iemId = 'PMV'))).toEqual(['stations.nearby.stations[1].iemId: station PMV']);
    expect(planted((c) => (c.links[0].about = 'as at lspc')).length).toBe(1);
    expect(planted((c) => (c.stations.reporting.elevationFt = 1204))).toEqual(['stations.reporting.elevationFt: elevation 1204']);
    expect(planted((c) => (c.site.landingAreas[2].lat = 40.8703))).toEqual([]);
    expect(planted((c) => Object.assign(c.site.landingAreas[2], { lat: 40.8703, lon: -96.1085 }))).toEqual(['site.landingAreas[2]: a point in Nebraska']);
    // A station identifier is matched as a word, not inside another word.
    expect(planted((c) => (c.site.note = 'LOFFT and KOFFEE'))).toEqual([]);
  });

  it('has every point in Arizona', () => {
    const pts = [
      sdaz.site.referencePoint,
      ...(sdaz.site.landingAreas ?? []),
      sdaz.stations.reporting,
      ...(sdaz.stations.taf?.stations ?? []),
      sdaz.stations.radar!,
    ];
    expect(pts).toHaveLength(9);
    for (const p of pts) {
      expect(p.lat).toBeGreaterThan(31.3);
      expect(p.lat).toBeLessThan(37.01);
      expect(p.lon).toBeGreaterThan(-114.9);
      expect(p.lon).toBeLessThan(-109.0);
    }
  });
});

describe('Skydive Arizona\'s places, each held to its own figures', () => {
  const ref = sdaz.site.referencePoint;
  const from = (p: { lat: number; lon: number }) => {
    const mi = haversineMiles(ref.lat, ref.lon, p.lat, p.lon);
    return { mi, ft: mi * 5280, toward: compass(initialBearingDeg(ref.lat, ref.lon, p.lat, p.lon)) };
  };

  it('has the reference point the maintainer settled, at USGS\'s elevation, as the middle of the three areas', () => {
    expect(ref.lat).toBe(32.80482);
    expect(ref.lon).toBe(-111.57939);
    expect(ref.elevation.ft).toBe(1508);
    const areas = sdaz.site.landingAreas!;
    const middle = (pick: (a: { lat: number; lon: number }) => number): number => areas.reduce((sum, a) => sum + pick(a), 0) / areas.length;
    expect(middle((a) => a.lat)).toBeCloseTo(ref.lat, 5);
    expect(middle((a) => a.lon)).toBeCloseTo(ref.lon, 5);
  });

  it('puts each station where it is from the reference point, to a tenth of a mile', () => {
    // Worked 2026-12-02 from the config's own coordinates: one set of
    // figures, from the reference point. The survey's and the handoff's
    // (KP08 12.9 mi, the TAFs 34.8, 49.8 and 59.4) were measured from an
    // earlier point 0.44 mi away and are not these. A mistyped digit in a
    // coordinate moves a station by more than a tenth of a mile.
    expect(sdaz.stations.reporting.id).toBe('KP08');
    const kp08 = from(sdaz.stations.reporting);
    expect(kp08.mi).toBeCloseTo(12.68, 1);
    expect(kp08.toward).toBe('NE');
    const taf = sdaz.stations.taf!.stations.map((s) => ({ id: s.id, ...from(s) }));
    expect(taf.map((s) => s.id)).toEqual(['KIWA', 'KPHX', 'KSDL']);
    for (const [i, mi] of [35.03, 50.17, 59.68].entries()) expect(taf[i].mi, taf[i].id).toBeCloseTo(mi, 1);
    expect(taf.map((s) => s.toward)).toEqual(['N', 'NNW', 'NNW']);
    // Nearest first, as the chain is read.
    expect(taf.map((s) => s.mi)).toEqual([...taf.map((s) => s.mi)].sort((a, b) => a - b));
    const radar = from(sdaz.stations.radar!);
    expect(radar.mi).toBeCloseTo(33.87, 1);
    expect(radar.toward).toBe('N');
  });

  it('holds each station\'s elevation and each product code', () => {
    // IEM's figure for the station, 473.3 m. api.weather.gov gives 479.8 m
    // (1,574 ft), which the config says beside it and does not take.
    expect(sdaz.stations.reporting.elevationFt).toBe(1553);
    expect(sdaz.stations.reporting.caveat).toContain('1,553 ft');
    expect(sdaz.stations.reporting.caveat).toContain('1,574 ft');
    expect(sdaz.stations.reporting.feeds).toEqual([
      { feed: 'iem', id: 'P08', network: 'AZ_ASOS' },
      expect.objectContaining({ feed: 'nws', id: 'KP08' }),
    ]);
    expect(sdaz.stations.taf!.stations.map((s) => s.nwsProductLocation)).toEqual(['IWA', 'PHX', 'SDL']);
  });

  it('holds each landing area\'s name to its own coordinates, and to its side of the reference point', () => {
    // Until 2026-12-02 only the distance was held, so North's name on
    // South's coordinates passed. The three centres as measured on USGS's
    // image, each with where the drop zone's own map puts that name.
    const areas = sdaz.site.landingAreas!.map((a) => ({ name: a.name, lat: a.lat, lon: a.lon, toward: from(a).toward, ft: Math.round(from(a).ft) }));
    expect(areas).toEqual([
      { name: 'North Landing Area', lat: 32.80612, lon: -111.58155, toward: 'NW', ft: 815 },
      { name: 'South Landing Area', lat: 32.80328, lon: -111.58002, toward: 'SSW', ft: 594 },
      { name: 'Tunnel Landing Area', lat: 32.80505, lon: -111.57661, toward: 'E', ft: 857 },
    ]);
    expect(sdaz.site.landingAreas!.some((a) => /pond/i.test(a.name ?? ''))).toBe(false);
  });
});

describe('Skydive Arizona\'s own words, held word for word', () => {
  const CANOPY_POLICY = 'https://www.skydiveaz.com/wp-content/uploads/2024/07/canopy-flight-policies.pdf';
  const HAZARDS = 'https://www.skydiveaz.com/wp-content/uploads/2024/07/known-landing-hazards.pdf';

  it('gives every landing area the rules the drop zone\'s map letters under its name, and no area none', () => {
    // Read 2026-12-02 on the "Landing Area Rules" map, page 1 of the
    // canopy-flight policy, which letters them in capitals. One pin with a
    // rule beside two with none read as "no rule here" on the two: the
    // first config gave only the tunnel area its rule.
    const rules = Object.fromEntries(sdaz.site.landingAreas!.map((a) => [a.name, a.rules?.quotes]));
    expect(rules).toEqual({
      'North Landing Area': ['100 jumps required', 'landings east/west only', 'no turns over 180 degrees'],
      'South Landing Area': ['landings north/south only', 'no turns over 90 degrees'],
      'Tunnel Landing Area': ['often reserved for military training, do not land here without approval from the safety officer'],
    });
  });

  it('gives each hazard its heading and every sentence the document labels as the risk under it', () => {
    // Read 2026-12-02 from the PDF's text, each risk the words after
    // "RISK:" under that heading, to the end of the paragraph. A heading
    // alone names a wind and a landing area and reads as where to land.
    expect(sdaz.hazards!.cases).toEqual([
      { heading: 'All wind conditions', risks: ['Collisions between canopies.'] },
      {
        heading: 'With light or calm winds, or direct cross wind in the North Landing Area',
        risks: [
          'The number one landing risk at Skydive Arizona is overshooting to the west in our North Landing Area.',
          'Traffic landing in opposite directions.',
        ],
      },
      {
        heading: 'With winds from the south or southwest in the North and South Landing Areas',
        risks: [
          'When the wind is from the south or southwest, there can be heavy turbulence downwind of buildings and trees in both landing areas, especially the North Landing Area. This turbulence can cause loss of lift or even canopy collapse, resulting in hard landings.',
          'If the landing pattern in the North Landing Area is to the west and the landing pattern in the South Landing Area is to the south, the two patterns can potentially cross each other in the area northeast of the central dropzone grounds. The crossing patterns present a significant risk of canopy collisions.',
        ],
      },
      {
        heading: 'With winds from the north in the North Landing Area',
        risks: [
          'A crosswind from the north increases the risk of being pushed across the landing area towards obstacles or other traffic, especially along the “beer line” in the North Landing Area.',
        ],
      },
      {
        heading: 'With winds from the northeast or east in the North and South Landing Areas',
        risks: ['Being pushed into the obstacle field west of the landing area. Both areas have significant hazards to the west.'],
      },
    ]);
  });

  it('puts each quotation beside its source, its address, the day it was read and the document\'s own date', () => {
    const quoted = [...sdaz.site.landingAreas!.map((a) => ({ what: a.name, ...a.rules! })), { what: 'hazards', ...sdaz.hazards! }];
    expect(quoted).toHaveLength(4);
    for (const q of quoted) {
      expect(q.source, q.what).toContain('Skydive Arizona');
      expect(q.url, q.what).toBe(q.what === 'hazards' ? HAZARDS : CANOPY_POLICY);
      expect(q.date, q.what).toBe('2026-12-02');
      // The file's own date. Printed with the day read alone, a rule
      // from 2014 would read as one from this month.
      expect(q.documentDate, q.what).toBe('2014-01-14');
    }
  });

  it('keeps in a printable caveat that the documents are from 2014 and that the briefing is the authority', () => {
    const caveats = [...sdaz.site.landingAreas!.map((a) => a.rules?.caveat), sdaz.hazards?.caveat];
    expect(caveats).toHaveLength(4);
    for (const caveat of caveats) {
      expect(caveat).toContain('dated 2014-01-14 by its own metadata');
      expect(caveat).toContain('prints no date and no revision');
      expect(caveat).toContain('its briefing on the day is the authority');
    }
    // A caveat is the page's, never a note's: a note is taken out before
    // the site is built.
    expect(JSON.stringify(withoutNotes(sdazJson))).toContain('its briefing on the day is the authority');
  });

  it('copies nothing else from the drop zone\'s pages: no price, hour or phone number', () => {
    for (const l of sdaz.links ?? []) expect(l.url, l.label).toMatch(/^https:\/\//);
    // Nothing with a dollar sign, "am" or "pm" after a digit, or a run of
    // seven digits.
    const copied = values(sdazJson).filter(({ path, value }) => typeof value === 'string' && !/(^|\.)url$/.test(path) && /\$\d|\d\s?[ap]m\b|\d{3}[-. ]\d{4}/i.test(value));
    expect(copied).toEqual([]);
  });
});

describe('what a jumper needs to know sits where a page can print it', () => {
  // Each of these was in a `note` until 2026-12-02, which is taken out
  // before the site is built, so no page could have shown it.
  const onPage = withoutNotes(parseDzConfig(sdazJson));

  it('says which aircraft are for special events, and which is named for one event only', () => {
    const caveat = Object.fromEntries(onPage.jumping!.aircraft!.map((a) => [a.type, a.caveat]));
    expect(caveat['Twin Otter']).toBeUndefined();
    expect(caveat.Skyvan).toBeUndefined();
    expect(caveat['DC-3']).toContain('for special events');
    expect(caveat['Beech-18']).toContain('for special events');
    expect(caveat.Huey).toContain('one event');
    expect(caveat.Huey).toContain('not on the drop zone\'s Aircraft Policies page');
  });

  it('says the drop zone posts its own jump run', () => {
    expect(onPage.jumping?.caveat).toContain('posts its jump run\'s direction and ground speed on its own Daily Conditions board');
    expect(onPage.jumping?.source).toContain('Aircraft Policies');
  });

  it('says the waiver link is the drop zone’s own, as opened on 2026-12-04', () => {
    const waiver = onPage.links!.find((l) => l.label === 'Online waiver');
    expect(waiver?.caveat).toBeUndefined();
    expect(waiver?.about).toBe('Skydive Arizona’s jumper waiver, to fill in and sign online');
  });

  it('says what one feed has served for the reporting station, and over how long its interval was measured', () => {
    const nws = onPage.stations.reporting.feeds.find((f) => f.feed === 'nws');
    expect(nws?.caveat).toContain('answers for it only when asked by name');
    expect(nws?.caveat).toContain('no decoded wind speed');
    expect(onPage.stations.reporting.reportInterval).toMatchObject({ minutes: 20, caveat: 'Measured over two days only.' });
  });

  it('names no file of this repository and no developer\'s word in anything a page may print', () => {
    // A `source` is printed as who said so: "docs/sdaz-handoff-..." there
    // would publish a path in a private repository, and "the maintainer"
    // on Skydive Arizona's page reads as someone at the drop zone.
    const printable = values(onPage).filter(({ value }) => typeof value === 'string');
    const paths = printable.filter(({ value }) => /\b(docs|scripts|src|tests)\/[\w.-]+/.test(String(value)));
    expect(paths).toEqual([]);
    expect(printable.filter(({ value }) => /provisional|the template plan|the build brief|Deferred \d/.test(String(value)))).toEqual([]);
    expect(printable.filter(({ value }) => String(value).replace(/this page's maintainer/g, '').includes('the maintainer'))).toEqual([]);
    // And the search finds each kind in the file as written, notes and all.
    const written = values(sdazJson).filter(({ value }) => typeof value === 'string');
    expect(written.some(({ value }) => /\bdocs\/[\w.-]+/.test(String(value)))).toBe(true);
    expect(written.some(({ value }) => /provisional/.test(String(value)))).toBe(true);
  });
});

describe('the choices that are not yet the maintainer\'s', () => {
  const PROVISIONAL = "provisional, not yet the maintainer's choice";

  it('are marked, each note opening with the brief\'s words, and nothing she has chosen is', () => {
    // Every note in the file that says so, by path: the station the flags
    // read, the station named second, the TAF chain, the hazards' form,
    // and that the swoop pond has no pin. The reference point and the
    // three pins are hers (2026-11-30) and the highest exit is the drop
    // zone's own words: none of those is a choice waiting on her.
    const marked = values(sdazJson)
      .filter(({ path, value }) => /(^|\.)note$/.test(path) && String(value).includes('provisional'))
      .map(({ path, value }) => ({ path, opens: String(value).startsWith(PROVISIONAL) }));
    expect(marked).toEqual([
      // The file's own note, which names the phrase to search for.
      { path: 'note', opens: false },
      { path: 'site.note', opens: true },
      { path: 'stations.reporting.note', opens: true },
      { path: 'stations.nearby.note', opens: true },
      { path: 'stations.taf.note', opens: true },
      { path: 'hazards.note', opens: true },
    ]);
    expect(sdaz.site.note).toContain('no pin for the swoop pond');
    // The word is in no other field of the file.
    expect(values(sdazJson).filter(({ path, value }) => !/(^|\.)note$/.test(path) && /provisional/i.test(String(value)))).toEqual([]);
  });

  it('are as the brief gives them', () => {
    // KP08 read, KCGZ named second.
    expect(sdaz.stations.nearby?.stations.map((s) => s.id)).toEqual(['KP08', 'KCGZ']);
    // 13,000 ft above the ground as the highest, in the drop zone's own
    // words; the usual and the hop-and-pop not given.
    expect(sdaz.jumping?.exitAltitudes?.highest).toMatchObject({ ftAgl: 13000, url: 'https://www.skydiveaz.com/tandem-skydiving/' });
    expect(sdaz.jumping?.exitAltitudes?.usual).toBeUndefined();
    expect(sdaz.jumping?.exitAltitudes?.hopAndPop).toBeUndefined();
  });
});

describe('Skydive Arizona\'s wind limit: none found, which is not none posted', () => {
  it('carries no tiers and no word of the drop zone\'s that it posts none', () => {
    expect(sdaz.limits?.windTiers).toBeUndefined();
    expect(sdaz.limits?.nonePosted).toBeUndefined();
  });

  it('says where the search looked, when, and where nobody looked', () => {
    const found = sdaz.limits!.noneFound!;
    expect(found.searched).toContain('Skydive Arizona\'s website on 2026-11-30 and 2026-12-01');
    expect(found.notSearched).toContain('the Daily Conditions board at the drop zone');
    expect(found.notSearched).toContain('its waiver');
    expect(found.date).toBe('2026-12-01');
    // Whose finding it is: a search's, not the drop zone's.
    expect(found.source).toContain('a search');
    expect(found.source).not.toMatch(/Skydive Arizona says|the drop zone says/);
  });
});

describe('the edge cases the contract says a config must carry, as Skydive Arizona has them', () => {
  it('has no GPS point, no airport identifier, a time zone with no daylight saving, and several landing areas', () => {
    expect(sdaz.site.gpsPoint).toBeUndefined();
    expect(sdaz.site.airport).toBeUndefined();
    expect(sdaz.site.timeZone).toBe('America/Phoenix');
    expect(sdaz.site.landingAreas).toHaveLength(3);
  });

  // The maintainer, 2026-12-04: the airspeed box opens on 80 kt, a typical
  // Twin Otter figure from a pilots' site, labelled as not the drop zone's.
  it('has several aircraft, each attributed to a page of the drop zone\'s, and one jump-run airspeed: the Twin Otter\'s typical 80 kt, not Skydive Arizona\'s', () => {
    const aircraft = sdaz.jumping!.aircraft!;
    expect(aircraft.map((a) => a.type)).toEqual(['Twin Otter', 'Skyvan', 'DC-3', 'Beech-18', 'Huey']);
    for (const a of aircraft) {
      expect(a.source, a.type).toContain('Skydive Arizona');
      expect(a.url, a.type).toMatch(/^https:\/\/www\.skydiveaz\.com\//);
      if (a.type !== 'Twin Otter') expect(a.jumpRunAirspeed, a.type).toBeUndefined();
    }
    const otter = aircraft[0].jumpRunAirspeed!;
    expect(otter.lowKt).toBe(80);
    expect(otter.url).toBe('https://diverdriver.com/dehavilland-twin-otter/');
    expect(otter.caveat).toContain('Not Skydive Arizona');
  });

  it('says of every link whether it was opened, in a note beside it', () => {
    // CLAUDE.md, "At the DZ": a link the maintainer gives that could not
    // be opened from here says so in the config. Three of these were
    // listed with no such word until 2026-12-02.
    const said = Object.fromEntries(sdazJson.links.map((l) => [l.label, /^(Opened|Not opened)\b/.test(l.note ?? '')]));
    expect(Object.keys(said)).toHaveLength(16);
    expect(Object.entries(said).filter(([, has]) => !has)).toEqual([]);
    const unopened = sdazJson.links.filter((l) => (l.note ?? '').startsWith('Not opened')).map((l) => l.label);
    expect(unopened).toEqual([]);
  });

  it('has no dated fact, relay, page counter, research page, canopy list or comparison', () => {
    expect(sdaz.facts).toBeUndefined();
    expect(sdaz.extras).toBeUndefined();
  });
});
