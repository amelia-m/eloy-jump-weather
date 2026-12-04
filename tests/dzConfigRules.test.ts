import { describe, expect, it } from 'vitest';
import { DzConfigError, parseDzConfig, QUOTE_MAX_CHARS, type DzConfigFault } from '../src/config/dz/shape';
import lspcJson from '../src/config/dz/lspc.json';
import sdazJson from '../src/config/dz/sdaz.json';

/* One refusing case for every rule the config's check holds
 * (src/config/dz/shape.ts), beside the ones tests/dzConfig.test.ts already
 * has. The review of 2026-12-02 changed the check eighteen ways, one at a
 * time, and twelve passed every test: a rule nobody tests can be deleted
 * with the suite green, and a config's check is only as good as the rule
 * that is still there. Each case here was proven by taking its rule out of
 * shape.ts and watching it fail (docs/reviews/2026-12-02-round-one-fixes.md
 * lists them).
 *
 * A case names the one path its rule reports at, so a different rule
 * failing on the same edit does not pass for it. */

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- a config as parsed JSON, to be broken one field at a time
type Loose = any;

const lspc = (): Loose => JSON.parse(JSON.stringify(lspcJson));
const sdaz = (): Loose => JSON.parse(JSON.stringify(sdazJson));

/** One edit to a config, for a table of them: typed here so each row's
 *  arrow function need not say what it returns. */
const edit = (f: (c: Loose) => void): ((c: Loose) => void) => f;

/** Every fault a config has, none when it passes. */
function faultsOf(raw: unknown, today?: string): readonly DzConfigFault[] {
  try {
    parseDzConfig(raw, undefined, { today });
    return [];
  } catch (e) {
    if (e instanceof DzConfigError) return e.faults;
    throw e;
  }
}

/** The fault at a path after one edit to LSPC's config (or to Skydive
 *  Arizona's), as "path: problem", or 'no fault there'. */
function after(edit: (c: Loose) => void, path: string, base: () => Loose = lspc): string {
  const c = base();
  edit(c);
  const found = faultsOf(c).find((f) => f.path === path);
  return found ? `${found.path}: ${found.problem}` : `no fault at ${path}`;
}

/** What an edit leaves wrong, as paths. */
function paths(edit: (c: Loose) => void, base: () => Loose = lspc): string[] {
  const c = base();
  edit(c);
  return faultsOf(c).map((f) => f.path);
}

describe('a value of the wrong kind', () => {
  it('refuses a fraction where a whole number belongs', () => {
    expect(after((c) => (c.site.referencePoint.elevation.ft = 1182.5), 'site.referencePoint.elevation.ft')).toContain('expected a whole number, got 1182.5');
    expect(after((c) => (c.stations.reporting.reportInterval.minutes = 20.5), 'stations.reporting.reportInterval.minutes')).toContain('whole number');
  });

  it('refuses a figure below what its kind can be', () => {
    expect(after((c) => (c.stations.reporting.reportInterval.minutes = 0), 'stations.reporting.reportInterval.minutes')).toContain('0 is below 1');
    expect(after((c) => (c.jumping.exitAltitudes.usual.ftAgl = 0), 'jumping.exitAltitudes.usual.ftAgl')).toContain('is below 1');
    expect(after((c) => (c.limits.windTiers.tiers[0].wind = -1), 'limits.windTiers.tiers[0].wind')).toContain('is below 0');
  });

  it('refuses a figure above what its kind can be, an elevation off the planet among them', () => {
    expect(after((c) => (c.site.referencePoint.lon = -196.1085), 'site.referencePoint.lon')).toContain('is below -180');
    expect(after((c) => (c.extras.comparisons.cloudCover.ceilingHours.nws = 173), 'extras.comparisons.cloudCover.ceilingHours.nws')).toContain('173 is above 100');
    expect(after((c) => (c.site.referencePoint.elevation.ft = 1e9), 'site.referencePoint.elevation.ft')).toContain('is above 29100');
    expect(after((c) => (c.stations.reporting.elevationFt = -12040), 'stations.reporting.elevationFt')).toContain('is below -1500');
  });

  it('refuses a number that is not a finite one', () => {
    // JSON has no NaN, but 1e400 is valid JSON and parses to Infinity.
    const huge = JSON.parse('1e400') as number;
    expect(huge).toBe(Infinity);
    expect(after((c) => (c.site.referencePoint.lon = huge), 'site.referencePoint.lon')).toContain('expected a number');
    expect(after((c) => (c.site.referencePoint.lat = NaN), 'site.referencePoint.lat')).toContain('expected a number');
    expect(after((c) => (c.limits.windTiers.tiers[0].wind = -Infinity), 'limits.windTiers.tiers[0].wind')).toContain('expected a number');
  });

  it('refuses a string with a space at one end, a line break or a character that cannot be seen', () => {
    expect(after((c) => (c.site.town = 'Weeping Water, NE '), 'site.town')).toContain('a space at one end');
    expect(after((c) => (c.site.town = ' Weeping Water, NE'), 'site.town')).toContain('a space at one end');
    // Written from their codes: a zero-width space, a line break, a tab.
    const zeroWidth = String.fromCharCode(0x200b);
    expect(after((c) => (c.site.name = `Sample${zeroWidth} Club`), 'site.name')).toContain('cannot be seen');
    // At the end, where `trim()` leaves it and no editor shows it.
    expect(after((c) => (c.site.name = `Sample Club${zeroWidth}`), 'site.name')).toContain('cannot be seen');
    expect(after((c) => (c.site.name = `Sample${String.fromCharCode(10)}Club`), 'site.name')).toContain('line break');
    expect(after((c) => (c.site.name = `Sample${String.fromCharCode(9)}Club`), 'site.name')).toContain('line break');
  });

  it.each([
    ['stations.reporting.feeds[0].feed', edit((c) => (c.stations.reporting.feeds[0].feed = 'awc'))],
    ['site.airport.use', edit((c) => (c.site.airport.use = 'club'))],
    ['limits.windTiers.binds', edit((c) => (c.limits.windTiers.binds = 'everyone'))],
    ['limits.windTiers.unit', edit((c) => (c.limits.windTiers.unit = 'km/h'))],
    ['extras.researchPages[1]', edit((c) => (c.extras.researchPages[1] = 'gossip'))],
  ] as const)('refuses a word that is not one of the field’s own, at %s', (path, edit) => {
    expect(after(edit, path)).toContain('expected "');
  });

  it.each([
    ['javascript:alert(1)', 'a script, not an address'],
    ['data:text/html,hello', 'data, not an address'],
    ['http://skydivelspc.com/', 'http: the page is served over https and a config is held to it'],
    ['https:foo', 'no slashes: the URL parser repairs it, a link does not'],
    ['https:/skydivelspc.com', 'one slash'],
    ['https://', 'no host'],
    ['skydivelspc.com', 'no scheme'],
  ])('refuses a link that is not an https address with a host: %s (%s)', (bad) => {
    expect(after((c) => (c.links[0].url = bad), 'links[0].url')).toContain('expected an https:// address with a host');
    expect(after((c) => (c.extras.relay.url = bad), 'extras.relay.url')).toContain('expected an https:// address with a host');
  });

  it('refuses an address with a sign-in in it, and takes a plain https one', () => {
    expect(after((c) => (c.links[0].url = 'https://reader:secret@example.org/'), 'links[0].url')).toContain('a user name or a password');
    expect(paths((c) => (c.links[0].url = 'https://example.org/a%20page?x=1#part'))).toEqual([]);
  });

  it('holds a source’s own address to the same form as any other link', () => {
    expect(after((c) => (c.site.gpsPoint.url = 'not an address'), 'site.gpsPoint.url')).toContain('expected an https:// address');
    expect(paths((c) => (c.site.gpsPoint.url = 'https://example.org/gps'))).toEqual([]);
  });

  it.each([
    ['stations.reporting.id', (c: Loose, bad: string) => (c.stations.reporting.id = bad)],
    ['stations.reporting.feeds[0].id', (c: Loose, bad: string) => (c.stations.reporting.feeds[0].id = bad)],
    ['stations.nearby.stations[2].id', (c: Loose, bad: string) => (c.stations.nearby.stations[2].id = bad)],
    ['stations.nearby.stations[2].iemId', (c: Loose, bad: string) => (c.stations.nearby.stations[2].iemId = bad)],
    ['stations.taf.stations[1].id', (c: Loose, bad: string) => (c.stations.taf.stations[1].id = bad)],
    ['stations.taf.stations[1].nwsProductLocation', (c: Loose, bad: string) => (c.stations.taf.stations[1].nwsProductLocation = bad)],
    ['stations.radar.id', (c: Loose, bad: string) => (c.stations.radar.id = bad)],
    ['site.airport.id', (c: Loose, bad: string) => (c.site.airport.id = bad)],
    ['extras.relay.tafStation', (c: Loose, bad: string) => (c.extras.relay.tafStation = bad)],
    ['extras.relay.nbmStation', (c: Loose, bad: string) => (c.extras.relay.nbmStation = bad)],
    ['extras.comparisons.forecastGust.station', (c: Loose, bad: string) => (c.extras.comparisons.forecastGust.station = bad)],
    ['extras.comparisons.cloudCover.station', (c: Loose, bad: string) => (c.extras.comparisons.cloudCover.station = bad)],
  ] as const)('holds an identifier to capitals and digits, since it goes into a feed’s address: %s', (path, edit) => {
    // Each was accepted until 2026-12-02: lower case, spaces and marks, and
    // a string that walks out of the address it is put in.
    for (const bad of ['kpmv', 'K P 08!!', '../../x?y=1&z', 'KPMVX', 'KP']) {
      expect(after((c) => edit(c, bad), path), bad).toContain('expected three or four capital letters and digits');
    }
  });

  it('holds an IEM network to its form', () => {
    expect(after((c) => (c.stations.reporting.feeds[0].network = 'NE_ASOS&x=1'), 'stations.reporting.feeds[0].network')).toContain('capital letters, digits and underscores');
    expect(after((c) => (c.stations.nearby.iemNetwork = 'ne_asos'), 'stations.nearby.iemNetwork')).toContain('capital letters, digits and underscores');
    expect(after((c) => (c.stations.nearby.iemNetwork = 'NEASOS'), 'stations.nearby.iemNetwork')).toContain('capital letters, digits and underscores');
  });

  it('holds a tier’s id and a sign photo’s file name to forms that are safe where they are used', () => {
    expect(after((c) => (c.limits.windTiers.tiers[0].id = 'waiver 0-5'), 'limits.windTiers.tiers[0].id')).toContain('with no space');
    expect(after((c) => (c.limits.windTiers.signPhoto.file = '../outside.jpg'), 'limits.windTiers.signPhoto.file')).toContain('no folder in it');
    expect(after((c) => (c.limits.windTiers.signPhoto.file = 'photos/sign.jpg'), 'limits.windTiers.signPhoto.file')).toContain('no folder in it');
  });

  it.each(['EST', 'CST6CDT', '+05:00', 'UTC'])('refuses a time zone that is not a region’s name, though this runtime knows it: %s', (zone) => {
    expect(after((c) => (c.site.timeZone = zone), 'site.timeZone')).toContain("expected a zone by its region's name");
  });

  it('refuses a time zone in another letter case, naming the right one, and takes the list’s own spellings', () => {
    expect(after((c) => (c.site.timeZone = 'america/chicago'), 'site.timeZone')).toContain('spelt "America/Chicago"');
    expect(after((c) => (c.site.timeZone = 'AMERICA/PHOENIX'), 'site.timeZone')).toContain('spelt "America/Phoenix"');
    for (const zone of ['America/Phoenix', 'America/Argentina/Buenos_Aires', 'America/Port-au-Prince', 'Pacific/Honolulu']) {
      expect(paths((c) => (c.site.timeZone = zone)), zone).toEqual([]);
    }
  });

  it('refuses a pair that is not two numbers', () => {
    const at = 'extras.canopy.chart.rows[0].maxExit.student';
    expect(after((c) => (c.extras.canopy.chart.rows[0].maxExit.student = [140]), at)).toContain('expected a pair of numbers');
    expect(after((c) => (c.extras.canopy.chart.rows[0].maxExit.student = [140, 64, 1]), at)).toContain('expected a pair of numbers');
    expect(after((c) => (c.extras.canopy.chart.rows[0].maxExit.student = [140, '64']), `${at}[1]`)).toContain('expected a number');
  });

  it('refuses a quotation longer than a short one, and takes one at the limit', () => {
    const long = 'x'.repeat(QUOTE_MAX_CHARS + 1);
    expect(after((c) => (c.hazards.cases[0].risks[0] = long), 'hazards.cases[0].risks[0]', sdaz)).toContain(`${QUOTE_MAX_CHARS + 1} characters`);
    expect(after((c) => (c.site.landingAreas[0].rules.quotes[0] = long), 'site.landingAreas[0].rules.quotes[0]', sdaz)).toContain('a quotation may be');
    expect(paths((c) => (c.hazards.cases[0].risks[0] = 'x'.repeat(QUOTE_MAX_CHARS)), sdaz)).toEqual([]);
  });
});

describe('a date against the calendar', () => {
  it('refuses a day that has not come, where the caller says what day it is', () => {
    const c = lspc();
    c.facts.hopAndPop.date = '2026-12-03';
    expect(faultsOf(c, '2026-12-02').map((f) => `${f.path}: ${f.problem}`)).toEqual(['facts.hopAndPop.date: 2026-12-03 has not come yet (the check ran on 2026-12-02)']);
    c.facts.hopAndPop.date = '2026-12-02';
    expect(faultsOf(c, '2026-12-02')).toEqual([]);
  });

  it('holds no date against the calendar where no day is given: the check has no clock of its own', () => {
    const c = lspc();
    c.facts.hopAndPop.date = '9999-12-31';
    expect(faultsOf(c)).toEqual([]);
  });
});

describe('a key the shape does not have', () => {
  it.each(['constructor', 'toString', 'valueOf', 'hasOwnProperty', 'isPrototypeOf'])('refuses a name every object inherits: %s', (name) => {
    // `key in fields` is true of each of these on any object, so until
    // 2026-12-02 they passed and were dropped without a word.
    expect(after((c) => (c.site.referencePoint[name] = 1), `site.referencePoint.${name}`)).toContain('not a field this config has');
    expect(after((c) => (c[name] = { x: 1 }), name)).toContain('not a field this config has');
  });

  it('refuses "__proto__" as a file would hold it', () => {
    // An assignment would set the prototype; a JSON file makes it a key.
    const c = JSON.parse(JSON.stringify(lspcJson).replace('"schema":1,', '"schema":1,"__proto__":{"site":1},'));
    expect(Object.keys(c)).toContain('__proto__');
    expect(faultsOf(c).map((f) => f.path)).toEqual(['__proto__']);
  });

  it('does not take an inherited name for a required field that is missing', () => {
    // A shape with a field named as something every object has would
    // read the inherited value: the check reads own properties only.
    const c = lspc();
    delete c.site.name;
    expect(faultsOf(c).map((f) => f.path)).toEqual(['site.name']);
  });
});

describe('a part with nothing in it', () => {
  it.each(['limits', 'jumping', 'facts', 'page', 'extras'])('refuses %s as an empty object, a second spelling of "left out"', (part) => {
    expect(after((c) => (c[part] = {}), part)).toContain('holds none of its own fields');
  });

  it('refuses one that holds only a note, and one a level down', () => {
    expect(after((c) => (c.limits = { note: 'nothing found' }), 'limits')).toContain('holds none of its own fields');
    expect(after((c) => (c.jumping.exitAltitudes = {}), 'jumping.exitAltitudes')).toContain('holds none of its own fields');
    expect(after((c) => (c.extras.comparisons = {}), 'extras.comparisons')).toContain('holds none of its own fields');
  });
});

describe('who said so, and when', () => {
  it('names the source first, then the date, when a fact has neither', () => {
    expect(
      paths((c) => {
        delete c.facts.hopAndPop.source;
        delete c.facts.hopAndPop.date;
      }),
    ).toEqual(['facts.hopAndPop.source', 'facts.hopAndPop.date']);
  });

  it('refuses a caveat, or a source’s address, with nobody named as saying it', () => {
    expect(after((c) => (c.stations.radar.caveat = 'Out of service some days.'), 'stations.radar.source')).toContain('missing beside "caveat"');
    expect(after((c) => (c.stations.radar.url = 'https://example.org/radar'), 'stations.radar.source')).toContain('missing beside "url"');
    expect(paths((c) => Object.assign(c.stations.radar, { caveat: 'Out of service some days.', source: 'the NWS', date: '2026-12-01' }))).toEqual([]);
  });

  it('wants a measured report interval to say how it was measured', () => {
    expect(paths((c) => (c.stations.reporting.reportInterval = { minutes: 20 }))).toEqual([
      'stations.reporting.reportInterval.source',
      'stations.reporting.reportInterval.date',
    ]);
  });
});

describe('one thing listed twice', () => {
  it.each([
    ['stations.nearby.stations[3].id', edit((c) => (c.stations.nearby.stations[3] = { ...c.stations.nearby.stations[1] }))],
    ['stations.taf.stations[2].id', edit((c) => (c.stations.taf.stations[2] = { ...c.stations.taf.stations[0] }))],
    ['jumping.aircraft[1].type', edit((c) => c.jumping.aircraft.push({ type: 'Cessna 182' }))],
    ['links[4].url', edit((c) => (c.links[4].url = c.links[0].url))],
    ['extras.researchPages[3]', edit((c) => (c.extras.researchPages[3] = 'parity'))],
    ['extras.canopy.chart.rows[1].areaSqFt', edit((c) => (c.extras.canopy.chart.rows[1].areaSqFt = 200))],
    ['extras.canopy.studentSizes.sqFt[1]', edit((c) => (c.extras.canopy.studentSizes.sqFt[1] = 200))],
    ['site.landingAreas[1].name', edit((c) => (c.site.landingAreas = [{ name: 'Main', lat: 40.87, lon: -96.1 }, { name: 'Main', lat: 40.871, lon: -96.1 }]))],
  ] as const)('is refused at the second: %s', (path, edit) => {
    expect(after(edit, path)).toContain('is listed twice');
  });

  it('is refused for a hazards heading too', () => {
    expect(after((c) => (c.hazards.cases[3].heading = c.hazards.cases[0].heading), 'hazards.cases[3].heading', sdaz)).toContain('is listed twice');
  });
});

describe('rules across the stations', () => {
  it('holds the NWS feed’s id to the station’s own', () => {
    expect(after((c) => (c.stations.reporting.feeds[1].id = 'KLNK'), 'stations.reporting.feeds[1].id')).toContain('is not the station\'s own identifier, "KPMV"');
  });

  it('wants the reporting station among the nearby ones', () => {
    expect(after((c) => c.stations.nearby.stations.shift(), 'stations.nearby.stations')).toContain('the reporting station, "KPMV", is not among them');
  });

  it('holds the nearby stations’ one network, and the reporting station’s entry among them, to its own IEM feed', () => {
    expect(after((c) => (c.stations.nearby.iemNetwork = 'IA_ASOS'), 'stations.nearby.iemNetwork')).toContain('is not the reporting station\'s own IEM network, "NE_ASOS"');
    expect(after((c) => (c.stations.nearby.stations[0].iemId = 'OFF'), 'stations.nearby.stations[0].iemId')).toContain('is not the reporting station\'s IEM identifier, "PMV"');
    // A station IEM does not serve has no network of its own to hold the list to.
    expect(
      paths((c) => {
        c.stations.reporting.feeds.shift();
        c.stations.nearby.iemNetwork = 'IA_ASOS';
      }),
    ).toEqual([]);
  });

  it('refuses a reference point at zero and zero, and no other point', () => {
    expect(after((c) => Object.assign(c.site.referencePoint, { lat: 0, lon: 0 }), 'site.referencePoint')).toContain('what two empty values become');
    // On the equator, on the prime meridian, east of it: each a place a
    // drop zone can be. The check does not hold a point to a country.
    expect(paths((c) => Object.assign(c.site.referencePoint, { lat: 0, lon: -78.5 }))).toEqual([]);
    expect(paths((c) => Object.assign(c.site.referencePoint, { lat: 51.5, lon: 0 }))).toEqual([]);
    expect(paths((c) => Object.assign(c.site.referencePoint, { lat: 40.8703, lon: 96.1085 }))).toEqual([]);
  });

  it('names every landing area that lacks a name, not only the first', () => {
    const areas = [{ lat: 40.87, lon: -96.1 }, { name: 'East', lat: 40.87, lon: -96.09 }, { lat: 40.88, lon: -96.1 }];
    expect(paths((c) => (c.site.landingAreas = areas))).toEqual(['site.landingAreas[0].name', 'site.landingAreas[2].name']);
  });
});

describe('rules across how it jumps', () => {
  it.each(['usual', 'hopAndPop', 'windsTableFold'] as const)('holds %s to the highest exit', (key) => {
    expect(after((c) => (c.jumping.exitAltitudes[key] = { ftAgl: 13500 }), `jumping.exitAltitudes.${key}.ftAgl`)).toContain('is above the highest exit, 13000');
  });

  it('holds a hop-and-pop to the usual exit, and takes the two equal', () => {
    expect(after((c) => (c.jumping.exitAltitudes.hopAndPop = { ftAgl: 11000 }), 'jumping.exitAltitudes.hopAndPop.ftAgl')).toContain('11000 is above the usual exit, 10000');
    expect(paths((c) => (c.jumping.exitAltitudes.hopAndPop = { ftAgl: 10000 }))).toEqual([]);
    expect(paths((c) => (c.jumping.exitAltitudes.hopAndPop = { ftAgl: 3500 }))).toEqual([]);
  });

  it('refuses an airspeed range whose high end is below its low end', () => {
    expect(after((c) => (c.jumping.aircraft[0].jumpRunAirspeed.highKt = 70), 'jumping.aircraft[0].jumpRunAirspeed.highKt')).toContain('70 is below lowKt, 75');
  });
});

describe('a drop zone’s wind policy', () => {
  const said = { quote: 'We post no wind limit.', source: 'the drop zone’s safety officer', date: '2026-12-01' };
  const searched = {
    searched: 'the drop zone’s website',
    notSearched: 'the board at manifest',
    source: 'a search made for this page',
    date: '2026-12-01',
  };

  it('takes posted tiers, the drop zone’s own word that it posts none, or a search that found none', () => {
    expect(paths((c) => (c.limits = { nonePosted: said }))).toEqual([]);
    expect(paths((c) => (c.limits = { noneFound: searched }))).toEqual([]);
  });

  it('refuses two of the three together, naming the second', () => {
    expect(after((c) => (c.limits.nonePosted = said), 'limits.nonePosted')).toContain('given beside "windTiers"');
    expect(after((c) => (c.limits.noneFound = searched), 'limits.noneFound')).toContain('given beside "windTiers"');
    expect(after((c) => (c.limits = { nonePosted: said, noneFound: searched }), 'limits.noneFound')).toContain('given beside "nonePosted"');
  });

  it('refuses "none posted" on the word of a search: it wants the drop zone’s words', () => {
    // The slip the review named: a source of "nobody found one" would have
    // let a card say the drop zone has no limit.
    expect(after((c) => (c.limits = { nonePosted: { source: 'nobody found one', date: '2026-12-01' } }), 'limits.nonePosted.quote')).toContain('missing, and required');
  });

  it('refuses a search that does not say where it looked, or where it did not', () => {
    expect(after((c) => (c.limits = { noneFound: { ...searched, searched: undefined } }), 'limits.noneFound.searched')).toContain('missing, and required');
    expect(after((c) => (c.limits = { noneFound: { ...searched, notSearched: undefined } }), 'limits.noneFound.notSearched')).toContain('missing, and required');
    expect(after((c) => (c.limits = { noneFound: { ...searched, source: undefined } }), 'limits.noneFound.source')).toContain('missing, and required');
  });

  it('takes limits posted in knots, on a sign with no web address, binding students and licensed jumpers by tier', () => {
    // The made-up policy the review could not write (docs/reviews/
    // 2026-12-02-round-one-naive.md, 1.10).
    const policy = {
      label: 'Posted limits',
      unit: 'kt',
      tiers: [
        { id: 'student', label: 'Students', binds: 'student', wind: 12 },
        { id: 'under-100', label: 'Licensed, under 100 jumps', binds: 'licensed', wind: 18, gust: 22 },
      ],
      citation: { ref: 'The sign on the hangar wall, by manifest', source: 'the drop zone’s operator', date: '2026-12-01' },
    };
    expect(paths((c) => (c.limits = { windTiers: policy }))).toEqual([]);
  });

  it('wants whom a tier binds said once: on the policy, or on every tier', () => {
    expect(after((c) => (c.limits.windTiers.tiers[1].binds = 'licensed'), 'limits.windTiers.tiers[1].binds')).toContain('given beside the policy’s own "binds"');
    expect(
      paths((c) => {
        delete c.limits.windTiers.binds;
        c.limits.windTiers.tiers[0].binds = 'student';
      }),
    ).toEqual(['limits.windTiers.tiers[1].binds', 'limits.windTiers.tiers[2].binds', 'limits.windTiers.tiers[3].binds']);
  });
});

describe('rules across what only some drop zones have', () => {
  it('holds each student canopy size to a row of the chart', () => {
    expect(after((c) => (c.extras.canopy.studentSizes.sqFt[2] = 230), 'extras.canopy.studentSizes.sqFt[2]')).toContain('230 is not a row of the chart (200, 220, 240, 260, 280, 300)');
  });

  it('refuses a comparison whose last day is before its first', () => {
    expect(after((c) => (c.extras.comparisons.forecastGust.to = '2026-03-31'), 'extras.comparisons.forecastGust.to')).toContain('is before the first day compared, 2026-04-01');
    expect(paths((c) => (c.extras.comparisons.forecastGust.to = '2026-04-01'))).toEqual([]);
  });

  it('refuses a relay address that ends in a slash', () => {
    expect(after((c) => (c.extras.relay.url = `${c.extras.relay.url}/`), 'extras.relay.url')).toContain('ends in a slash');
  });

  it.each(['forecastGust', 'cloudCover'] as const)('refuses the %s comparison alone when it names another station', (key) => {
    // Each is held on its own: the rule once ran on the first only and
    // no test saw the difference.
    expect(paths((c) => (c.extras.comparisons[key].station = 'KOFF'))).toEqual([`extras.comparisons.${key}.station`]);
  });
});

describe('one broken rule does not hide another', () => {
  it('reports a rule broken inside a part and a rule broken across parts in the same run', () => {
    // The NWS feed's id is a rule inside the reporting station; the
    // comparisons' station is a rule over the whole file.
    expect(
      paths((c) => {
        c.stations.reporting.feeds[1].id = 'KLNK';
        c.extras.comparisons.cloudCover.station = 'KOFF';
        c.jumping.aircraft[0].jumpRunAirspeed.highKt = 70;
      }),
    ).toEqual(['stations.reporting.feeds[1].id', 'jumping.aircraft[0].jumpRunAirspeed.highKt', 'extras.comparisons.cloudCover.station']);
  });

  it('does not run a rule across fields on a value of the wrong kind', () => {
    // The station's rule walks its feeds as a list, and would throw on a
    // string. One fault, about the kind, and the check carries on.
    expect(paths((c) => (c.stations.reporting.feeds = 'iem'))).toEqual(['stations.reporting.feeds']);
    expect(paths((c) => (c.jumping.exitAltitudes.usual = 'ten thousand'))).toEqual(['jumping.exitAltitudes.usual']);
  });
});
