import { describe, expect, it } from 'vitest';
import { parseDzConfig, type DzConfig } from '../src/config/dz/shape';
import blankJson from '../src/config/dz/blank.json';
import { nearbyStationsFrom, repoLinksFrom, siteFrom } from '../src/config/site';
import { dzLinksFrom } from '../src/config/dzLinks';

/* A config's place, stations and links as the app reads them
 * (`siteFrom`, `nearbyStationsFrom`, `dzLinksFrom`): the cases no shipped
 * config has. LSPC's own are held in tests/dzConfigLspc.test.ts, the blank
 * config's and Skydive Arizona's in tests/dzValuesBlank.test.ts and
 * tests/dzValuesSdaz.test.ts. */

/** The blank config with some parts put in. Checked, so a part the shape
 *  refuses fails here and not as a puzzle further down. */
interface Loose {
  site: Record<string, unknown>;
  stations: { reporting: Record<string, unknown>; [part: string]: unknown };
  [part: string]: unknown;
}
const withParts = (parts: (c: Loose) => void): DzConfig => {
  const copy = JSON.parse(JSON.stringify(blankJson)) as Loose;
  parts(copy);
  return parseDzConfig(copy);
};

describe('siteFrom', () => {
  it('gives a station only IEM serves its IEM id and network, and no NWS id', () => {
    const cfg = withParts((c) => {
      c.stations.reporting.feeds = [{ feed: 'iem', id: 'XYZ', network: 'AZ_ASOS' }];
    });
    const station = siteFrom(cfg).metarStation;
    expect(station.iemId).toBe('XYZ');
    expect(station.iemNetwork).toBe('AZ_ASOS');
    expect('nwsId' in station).toBe(false);
  });

  it('takes each feed’s own id, whatever order the config lists them in', () => {
    const cfg = withParts((c) => {
      // The station's own id, since the check holds the NWS feed's to it.
      c.stations.reporting.id = 'KXYZ';
      c.stations.reporting.feeds = [
        { feed: 'nws', id: 'KXYZ' },
        { feed: 'iem', id: 'XYZ', network: 'AZ_ASOS' },
      ];
    });
    expect(siteFrom(cfg).metarStation).toMatchObject({ iemId: 'XYZ', iemNetwork: 'AZ_ASOS', nwsId: 'KXYZ' });
  });

  it('carries a GPS point with who gave it, when, and what was not checked, and none of the file’s note', () => {
    // Until 2026-12-02 this held that the coordinates came through alone:
    // the image's key then printed LSPC's attribution, typed, for any
    // config's point. The key reads these three now.
    const cfg = withParts((c) => {
      c.site.gpsPoint = { lat: 40.86, lon: -96.11, source: 'a pilot', date: '2026-12-02', caveat: 'read off one GPS', note: 'for the file’s reader' };
    });
    expect(siteFrom(cfg).gpsPin).toEqual({ lat: 40.86, lon: -96.11, source: 'a pilot', date: '2026-12-02', caveat: 'read off one GPS' });
    const bare = withParts((c) => {
      c.site.gpsPoint = { lat: 40.86, lon: -96.11, source: 'a pilot', date: '2026-12-02' };
    });
    expect(siteFrom(bare).gpsPin).toEqual({ lat: 40.86, lon: -96.11, source: 'a pilot', date: '2026-12-02' });
    expect('caveat' in siteFrom(bare).gpsPin!).toBe(false);
  });

  it('says the reference point is not a landing area once the config lists landing areas apart from it', () => {
    expect(siteFrom(parseDzConfig(blankJson)).dz.isLandingArea).toBe(true);
    const cfg = withParts((c) => {
      c.site.landingAreas = [{ lat: 40.871, lon: -96.109 }];
    });
    expect(siteFrom(cfg).dz.isLandingArea).toBe(false);
  });

  it('carries a public field’s identifier with its use, and a measured interval as minutes', () => {
    const cfg = withParts((c) => {
      c.site.airport = { id: 'E60', use: 'public' };
      c.stations.reporting.reportInterval = { minutes: 60, source: 'a count of its reports over thirty days', date: '2026-12-02' };
    });
    const site = siteFrom(cfg);
    expect(site.dz.icao).toBe('E60');
    expect(site.dz.fieldUse).toBe('public');
    expect(site.metarStation.reportIntervalMin).toBe(60);
  });
});

describe('nearbyStationsFrom', () => {
  it('is no stations and no network where the config names none', () => {
    expect(nearbyStationsFrom(parseDzConfig(blankJson))).toEqual({ stations: [], network: undefined });
  });

  it('keeps the config’s order and each station’s three fields only', () => {
    const cfg = withParts((c) => {
      c.stations.nearby = {
        iemNetwork: 'AZ_ASOS',
        stations: [
          { id: 'KBBB', iemId: 'BBB', name: 'Second by name, first by choice', note: 'for the file' },
          { id: 'KAAA', iemId: 'AAA', name: 'First by name', source: 'a list', date: '2026-12-02' },
          // The reporting station, which the check wants among them.
          { id: 'KPMV', iemId: 'PMV', name: 'The reporting station, listed last' },
        ],
      };
    });
    expect(nearbyStationsFrom(cfg)).toEqual({
      stations: [
        { id: 'KBBB', iemId: 'BBB', name: 'Second by name, first by choice' },
        { id: 'KAAA', iemId: 'AAA', name: 'First by name' },
        { id: 'KPMV', iemId: 'PMV', name: 'The reporting station, listed last' },
      ],
      network: 'AZ_ASOS',
    });
  });
});

describe('dzLinksFrom', () => {
  it('is an empty list where the config gives no links, so the card is not drawn', () => {
    expect(dzLinksFrom(parseDzConfig(blankJson))).toEqual([]);
  });

  it('passes on a link’s label, address and description, and none of the file’s own fields', () => {
    const cfg = withParts((c) => {
      c.links = [
        { label: 'Manifest', url: 'https://example.org/manifest', about: 'the day’s loads', source: 'the DZ', date: '2026-12-02', note: 'not opened' },
        { label: 'Shop', url: 'https://example.org/shop' },
      ];
    });
    expect(dzLinksFrom(cfg)).toEqual([
      { label: 'Manifest', url: 'https://example.org/manifest', about: 'the day’s loads' },
      { label: 'Shop', url: 'https://example.org/shop' },
    ]);
  });
});

describe('repoLinksFrom', () => {
  it('gives no link of any kind where the config names no repository', () => {
    const links = repoLinksFrom(undefined);
    expect(links.url).toBeUndefined();
    expect(links.github).toBe(false);
    expect(links.doc('docs/a.md')).toBeUndefined();
  });

  it('takes a slash off the end, so a link made from it has one slash and not two', () => {
    // LSPC's own two addresses differ in this: its page's ends in a slash
    // and its repository's does not, so the slash is an easy thing to type.
    const links = repoLinksFrom('https://github.com/example/zone/');
    expect(links.url).toBe('https://github.com/example/zone');
    expect(links.doc('docs/a.md')).toBe('https://github.com/example/zone/blob/main/docs/a.md');
    expect(repoLinksFrom('https://github.com/example/zone///').url).toBe('https://github.com/example/zone');
    expect(repoLinksFrom('https://github.com/example/zone')).toMatchObject({ url: 'https://github.com/example/zone', github: true });
  });

  it('makes a GitHub-shaped link only for an address on github.com', () => {
    for (const other of ['https://gitlab.com/group/project/', 'https://codeberg.org/someone/zone', 'https://github.example.org/a/b', 'https://notgithub.com/a/b']) {
      const links = repoLinksFrom(other);
      expect(links.github, other).toBe(false);
      expect(links.doc('docs/a.md'), other).toBeUndefined();
      expect(links.url, other).toBe(other.replace(/\/+$/, ''));
    }
  });
});
