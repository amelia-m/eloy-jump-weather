import { describe, expect, it } from 'vitest';
import { DZ } from '../src/config/dz';
import { DEFAULT_DZ_CONFIG, DZ_CONFIG_ENV, dzConfigFile, readDzConfigFile } from '../src/config/dz/load';
import { DzConfigError, optionalFieldsPresent, parseDzConfig, withoutNotes, type DzConfig } from '../src/config/dz/shape';
import lspcJson from '../src/config/dz/lspc.json';
import sdazJson from '../src/config/dz/sdaz.json';
import blankJson from '../src/config/dz/blank.json';

/* A drop zone's values behind a config (docs/task-contract-dz-config.md,
 * phase 1): the shape a config must have, the check that fails a build, and
 * how one config is chosen. tests/dzConfigRules.test.ts has a refusing case
 * for each rule the check holds, tests/dzConfigLoader.test.ts how a file is
 * found and read, and tests/dzConfigBundle.test.ts what reaches the built
 * site. tests/dzConfigLspc.test.ts holds LSPC's config to the app, and
 * tests/dzConfigSdaz.test.ts holds Skydive Arizona's to its sources and
 * clean of LSPC's values. */

const CONFIGS = { lspc: lspcJson, sdaz: sdazJson, blank: blankJson } as const;

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- a config as parsed JSON, to be broken one field at a time
type Loose = any;

/** A fresh copy of LSPC's config as parsed JSON, to break one field of. */
const lspc = (): Loose => JSON.parse(JSON.stringify(lspcJson));

/** The error a config fails with, or null when it passes. */
function fault(raw: unknown): DzConfigError | null {
  try {
    parseDzConfig(raw);
    return null;
  } catch (e) {
    if (e instanceof DzConfigError) return e;
    throw e;
  }
}

/** A copy of LSPC's config after `edit` has changed it. */
function edited(edit: (c: Loose) => void): unknown {
  const c = lspc();
  edit(c);
  return c;
}

describe('the three configs', () => {
  it.each(Object.entries(CONFIGS))('%s passes the check and comes back as it went in', (_name, json) => {
    // The check returns what it read, field for field: nothing is filled
    // in, renamed or dropped on the way, so the file is what the app gets.
    expect(parseDzConfig(json)).toEqual(json);
  });
});

describe('a config at fault fails with the path of the field', () => {
  it('names a required field that is missing', () => {
    const e = fault(edited((c) => delete c.site.referencePoint.elevation));
    expect(e?.path).toBe('site.referencePoint.elevation');
    expect(e?.message).toBe('site.referencePoint.elevation: missing, and required');
  });

  it('names a number given as a string, and shows the quotation marks that are the fault', () => {
    const e = fault(edited((c) => (c.site.referencePoint.elevation.ft = '1182')));
    expect(e?.path).toBe('site.referencePoint.elevation.ft');
    expect(e?.message).toBe('site.referencePoint.elevation.ft: expected a number, got a string ("1182")');
  });

  it.each([
    { bad: '11/24/2026', why: 'not year first' },
    { bad: '2026-13-01', why: 'no thirteenth month' },
    { bad: '2026-02-30', why: 'no such day, which a Date would roll into March' },
    { bad: '2026-11-24T00:00:00Z', why: 'a time as well' },
    { bad: 20261124, why: 'a number' },
  ])('names a malformed date: $bad ($why)', ({ bad }) => {
    const e = fault(edited((c) => (c.site.gpsPoint.date = bad)));
    expect(e?.path).toBe('site.gpsPoint.date');
    expect(e?.problem).toContain('expected a date as YYYY-MM-DD');
  });

  it('gives a list item its index, and the file its name when it has one', () => {
    const raw = edited((c) => (c.stations.taf.stations[1].lat = null));
    expect(fault(raw)?.path).toBe('stations.taf.stations[1].lat');
    expect(() => parseDzConfig(raw, 'src/config/dz/lspc.json')).toThrow(
      'src/config/dz/lspc.json: stations.taf.stations[1].lat: expected a number, got null',
    );
  });

  it('reports every fault in one run, in the order of the shape, each with its path', () => {
    // Until 2026-12-02 the check stopped at the first, so a first config
    // took a round of editing for every fault in it.
    const e = fault(
      edited((c) => {
        c.extras.pageCount.endpoint = 'not an address';
        c.site.timeZone = 'America/Weeping_Water';
        delete c.stations.reporting.name;
      }),
    );
    expect(e?.faults.map((f) => f.path)).toEqual(['site.timeZone', 'stations.reporting.name', 'extras.pageCount.endpoint']);
    // The first is still the error's own path, for a caller that wants one.
    expect(e?.path).toBe('site.timeZone');
    // The message says how many, then a line for each.
    const lines = e?.message.split('\n') ?? [];
    expect(lines[0]).toBe('3 faults in the config:');
    expect(lines[2]).toBe('  stations.reporting.name: missing, and required');
    expect(lines).toHaveLength(4);
  });

  it('refuses a field the shape does not have, so a misspelt optional field is not dropped in silence', () => {
    const e = fault(edited((c) => (c.site.referencePoint.elevationFT = 1182)));
    expect(e?.path).toBe('site.referencePoint.elevationFT');
    expect(e?.problem).toContain('not a field this config has');
  });

  it('refuses an empty string and an empty list: an absent part is left out, in one spelling', () => {
    expect(fault(edited((c) => (c.site.town = '')))?.path).toBe('site.town');
    expect(fault(edited((c) => (c.site.town = '   ')))?.path).toBe('site.town');
    expect(fault(edited((c) => (c.links = [])))?.path).toBe('links');
  });

  it('refuses a fact about the place with no source or no date beside it', () => {
    expect(fault(edited((c) => delete c.facts.hopAndPop.source))?.path).toBe('facts.hopAndPop.source');
    expect(fault(edited((c) => delete c.jumping.aircraft[0].jumpRunAirspeed.date))?.path).toBe(
      'jumping.aircraft[0].jumpRunAirspeed.date',
    );
    // Anywhere else the two are optional, but come together.
    expect(fault(edited((c) => delete c.stations.reporting.reportInterval.date))?.path).toBe(
      'stations.reporting.reportInterval.date',
    );
    expect(fault(edited((c) => delete c.stations.reporting.reportInterval.source))?.path).toBe(
      'stations.reporting.reportInterval.source',
    );
  });

  it('refuses a coordinate, a time zone or an address that cannot be one', () => {
    expect(fault(edited((c) => (c.site.referencePoint.lat = 96.1085)))?.path).toBe('site.referencePoint.lat');
    expect(fault(edited((c) => (c.site.timeZone = 'Central')))?.path).toBe('site.timeZone');
    expect(fault(edited((c) => (c.links[0].url = 'skydivelspc.com')))?.path).toBe('links[0].url');
  });

  it('accepts a time zone with no daylight saving, and an exit above 13,000 ft', () => {
    expect(fault(edited((c) => (c.site.timeZone = 'America/Phoenix')))).toBeNull();
    expect(
      fault(
        edited((c) => {
          c.jumping.exitAltitudes.highest.ftAgl = 18000;
          c.jumping.exitAltitudes.usual.ftAgl = 13500;
        }),
      ),
    ).toBeNull();
  });

  it('refuses an exit altitude above the highest one', () => {
    expect(fault(edited((c) => (c.jumping.exitAltitudes.usual.ftAgl = 13500)))?.path).toBe('jumping.exitAltitudes.usual.ftAgl');
  });

  it('wants a feed for the reporting station, each once, and a network for IEM alone', () => {
    expect(fault(edited((c) => (c.stations.reporting.feeds = [])))?.path).toBe('stations.reporting.feeds');
    expect(fault(edited((c) => delete c.stations.reporting.feeds[0].network))?.path).toBe('stations.reporting.feeds[0].network');
    expect(fault(edited((c) => (c.stations.reporting.feeds[1].network = 'NE_ASOS')))?.path).toBe('stations.reporting.feeds[1].network');
    expect(fault(edited((c) => (c.stations.reporting.feeds[1] = { ...c.stations.reporting.feeds[0] })))?.path).toBe('stations.reporting.feeds[1].feed');
    // One feed is enough: a station only one feed serves.
    expect(fault(edited((c) => c.stations.reporting.feeds.pop()))).toBeNull();
  });

  it('wants each landing area named once there is more than one', () => {
    const areas = [
      { lat: 40.87, lon: -96.1 },
      { name: 'East', lat: 40.87, lon: -96.09 },
    ];
    expect(fault(edited((c) => (c.site.landingAreas = areas)))?.path).toBe('site.landingAreas[0].name');
    expect(fault(edited((c) => (c.site.landingAreas = [areas[0]])))).toBeNull();
  });

  it('refuses posted tiers beside a statement that none are posted, and a tier id used twice', () => {
    const none = { quote: 'We post no wind limit.', source: 'the drop zone’s safety officer', date: '2026-12-01' };
    expect(fault(edited((c) => (c.limits.nonePosted = none)))?.path).toBe('limits.nonePosted');
    expect(fault(edited((c) => (c.limits.windTiers.tiers[2].id = 'waiver:0-5')))?.path).toBe('limits.windTiers.tiers[2].id');
    expect(fault(edited((c) => (c.limits = { nonePosted: none })))).toBeNull();
  });

  it('refuses a comparison run against another station: figures are never borrowed', () => {
    // Renaming the station leaves both figure sets naming the old one.
    // (It breaks other rules too, each reported in the same run; these
    // two are the ones this test is about.)
    const e = fault(edited((c) => (c.stations.reporting.id = 'KP08')));
    const borrowed = e?.faults.filter((f) => f.path.startsWith('extras.comparisons.')) ?? [];
    expect(borrowed.map((f) => f.path)).toEqual(['extras.comparisons.forecastGust.station', 'extras.comparisons.cloudCover.station']);
    for (const f of borrowed) expect(f.problem).toContain('only from the drop zone\'s own run');
  });

  it('refuses a config written to another version of the shape, or no config at all', () => {
    expect(fault(edited((c) => (c.schema = 2)))?.path).toBe('schema');
    expect(fault(null)?.message).toBe('the config: expected an object, got null');
  });
});

describe('the blank config', () => {
  it('holds only what a config cannot be without: every optional part is absent, notes included', () => {
    expect(optionalFieldsPresent(blankJson)).toEqual([]);
    // The same reading finds the optional parts of a config that has them,
    // so an empty answer is a finding and not a function that finds nothing.
    const inLspc = optionalFieldsPresent(lspcJson);
    expect(inLspc).toEqual(expect.arrayContaining(['note', 'site.shortName', 'site.gpsPoint', 'site.referencePoint.source', 'limits', 'links[0].about', 'extras.relay.tafStation']));
    expect(inLspc).not.toContain('site.gpsPoint.source');
  });

  it('holds no empty string, null or empty list in place of an absent part', () => {
    const blanks: string[] = [];
    const walk = (v: unknown, path: string): void => {
      if (v === null || v === '' || (Array.isArray(v) && v.length === 0)) blanks.push(path);
      else if (typeof v === 'object') for (const [k, x] of Object.entries(v as object)) walk(x, `${path}.${k}`);
    };
    walk(blankJson, 'blank');
    expect(blanks).toEqual([]);
  });

  it('is exactly the required fields of the shape: taking any one away fails the check', () => {
    const leaves: string[][] = [];
    const walk = (v: unknown, path: string[]): void => {
      if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
        for (const [k, x] of Object.entries(v)) walk(x, [...path, k]);
      }
      if (path.length > 0) leaves.push(path);
    };
    walk(blankJson, []);
    expect(leaves.length).toBeGreaterThan(10);
    for (const path of leaves) {
      const copy = JSON.parse(JSON.stringify(blankJson));
      const parent = path.slice(0, -1).reduce((o, k) => o[k], copy);
      delete parent[path[path.length - 1]];
      expect(fault(copy)?.path, path.join('.')).toBe(path.join('.'));
    }
  });
});

describe('choosing a config', () => {
  it('takes a bare name as a file beside the others, a path as it is, and nothing as LSPC', () => {
    expect(DZ_CONFIG_ENV).toBe('DZ_CONFIG');
    expect(DEFAULT_DZ_CONFIG).toBe('lspc');
    expect(dzConfigFile(undefined)).toBe('src/config/dz/lspc.json');
    expect(dzConfigFile('')).toBe('src/config/dz/lspc.json');
    expect(dzConfigFile('sdaz')).toBe('src/config/dz/sdaz.json');
    expect(dzConfigFile(' blank ')).toBe('src/config/dz/blank.json');
    expect(dzConfigFile('configs/mine.json')).toBe('configs/mine.json');
    expect(dzConfigFile('/tmp/dz.json')).toBe('/tmp/dz.json');
  });

  it.each(Object.entries(CONFIGS))('reads %s from its file, checked', (name, json) => {
    expect(readDzConfigFile(name)).toEqual(json);
  });

  it('fails on a file that is not there, naming the file and how a config is chosen', () => {
    expect(() => readDzConfigFile('nowhere')).toThrow(DzConfigError);
    expect(() => readDzConfigFile('nowhere')).toThrow(/^src\/config\/dz\/nowhere\.json: the config: cannot be read \(.*DZ_CONFIG names a file/);
  });

  it('fails on a file that is not JSON, or not a config, naming the file', () => {
    // Two files that are certainly in the repository and certainly not
    // configs: this test's own source, and the package manifest.
    // The pattern was "A or B" until 2026-12-02 (an alternation with no
    // group), so "is not JSON" passed with no file named.
    expect(() => readDzConfigFile('tests/dzConfig.test.ts')).toThrow(/^tests\/dzConfig\.test\.ts: the config: is not JSON/);
    // Every key of the manifest is a fault and every required part is
    // missing, all in the one message: the count, then a line each.
    expect(() => readDzConfigFile('package.json')).toThrow(/^package\.json: \d+ faults in the config:\n {2}name: not a field this config has/);
    expect(() => readDzConfigFile('package.json')).toThrow(/\n {2}site: missing, and required/);
  });

  it('gives the build the config the environment names, LSPC\'s when it names none, with its notes taken out', () => {
    const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
    const choice = env[DZ_CONFIG_ENV];
    const expected: DzConfig = withoutNotes(readDzConfigFile(choice));
    expect(DZ).toEqual(expected);
    if (choice === undefined || choice === '' || choice === 'lspc') {
      expect(DZ).toEqual(withoutNotes(lspcJson));
      expect(DZ.site.name).toBe(lspcJson.site.name);
    }
    expect(JSON.stringify(DZ)).not.toContain('"note"');
  });

  it('takes every note out, at any depth, and nothing else', () => {
    const noted = JSON.stringify(sdazJson).split('"note":').length - 1;
    expect(noted).toBeGreaterThan(10);
    const bare = withoutNotes(sdazJson);
    expect(JSON.stringify(bare)).not.toContain('"note"');
    // What is left still passes the check, and is the file but for its
    // notes: putting each note back gives the file.
    expect(parseDzConfig(bare)).toEqual(bare);
    const strip = (v: unknown): unknown => JSON.parse(JSON.stringify(v, (k, x) => (k === 'note' ? undefined : x)));
    expect(bare).toEqual(strip(sdazJson));
    // The file as read is left as it was.
    expect(JSON.stringify(sdazJson).split('"note":').length - 1).toBe(noted);
  });
});
