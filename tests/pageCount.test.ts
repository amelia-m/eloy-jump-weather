import { describe, expect, it } from 'vitest';
import { PAGE_COUNT_ENDPOINT, PAGE_COUNT_HOST } from '../src/config/pageCount';
import { connectSources } from '../src/config/tafRelay';
import { contentSecurityPolicy } from '../src/config/contentPolicy';
import { itLspc } from './support/lspc';
import { countSkipReason, countUrl, countedPath, type CountContext } from '../src/domain/pageCount';

// The host LSPC's site is deployed on, by name: `countSkipReason` takes the
// counted host as an argument, so the tests of it name one and read the
// same under any config. What LSPC's own build counts on is held once,
// below, under LSPC's config alone.
const LSPC_HOST = 'amelia-m.github.io';
const LSPC_ENDPOINT = 'https://amelia-m.goatcounter.com/count';

// A reader on the deployed site: every filter clear.
const reader: CountContext = {
  hostname: LSPC_HOST,
  inFrame: false,
  visibility: 'visible',
  webdriver: false,
  optedOut: false,
};

describe('countSkipReason', () => {
  it('counts a reader on the deployed site', () => {
    expect(countSkipReason(reader, LSPC_HOST)).toBeNull();
  });

  it('skips a browser opted out with #toggle-goatcounter on the same origin', () => {
    expect(countSkipReason({ ...reader, optedOut: true }, LSPC_HOST)).toBe('opted-out');
  });

  it('skips automation, so the daily live-site check is not counted as readers', () => {
    expect(countSkipReason({ ...reader, webdriver: true }, LSPC_HOST)).toBe('automated');
  });

  it('counts only on the deployed site: not a dev server, a preview by any name, a file or a fork', () => {
    // A file opened from disk has an empty hostname.
    for (const hostname of ['localhost', '127.0.0.1', '[::1]', 'mybox.local', '192.168.1.20', '', 'someone.github.io']) {
      expect(countSkipReason({ ...reader, hostname }, LSPC_HOST), hostname).toBe('other-host');
    }
  });

  itLspc('on LSPC’s build the counted host is the deployed site’s, and the count address the maintainer’s', () => {
    expect(PAGE_COUNT_HOST).toBe(LSPC_HOST);
    // The account's one site: a site code that is not on the account
    // counts nowhere (GoatCounter's 400, 2026-11-03).
    expect(PAGE_COUNT_ENDPOINT).toBe(LSPC_ENDPOINT);
  });

  it('counts on no host where the build has no count address or no address of its own', () => {
    // Both come from the build's config (src/config/pageCount.ts). Whatever
    // the config, the two agree: no count address, no counted host.
    if (PAGE_COUNT_ENDPOINT === null) expect(PAGE_COUNT_HOST).toBeNull();
    expect(countSkipReason(reader, null)).toBe('other-host');
  });

  it('counts nowhere for a site with no deployed address', () => {
    for (const hostname of ['amelia-m.github.io', 'localhost', '']) {
      expect(countSkipReason({ ...reader, hostname }, null), hostname).toBe('other-host');
    }
  });

  it('skips a frame and a prerender', () => {
    expect(countSkipReason({ ...reader, inFrame: true }, LSPC_HOST)).toBe('frame');
    expect(countSkipReason({ ...reader, visibility: 'prerender' }, LSPC_HOST)).toBe('prerender');
  });
});

describe('countedPath', () => {
  it('counts the Jumpers tab as the page itself', () => {
    expect(countedPath('/lspc-weather/', null)).toBe('/lspc-weather/');
  });

  it('keeps the # page, which the browser treats as one document', () => {
    expect(countedPath('/lspc-weather/', 'citations')).toBe('/lspc-weather/#citations');
    expect(countedPath('/lspc-weather/', 'pilots')).toBe('/lspc-weather/#pilots');
  });
});

describe('countUrl', () => {
  const data = {
    path: '/lspc-weather/#parity',
    title: 'LSPC Weather — Skydiving conditions for NE69',
    referrer: 'https://bsky.app/',
    query: '?utm_source=bluesky',
    screenWidth: 390,
  };

  it("sends GoatCounter's parameters, encoded", () => {
    const url = new URL(countUrl('https://amelia-m.goatcounter.com/count', data, 'ab12c'));
    expect(url.origin + url.pathname).toBe('https://amelia-m.goatcounter.com/count');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      p: '/lspc-weather/#parity',
      r: 'https://bsky.app/',
      t: data.title,
      s: '390',
      q: '?utm_source=bluesky',
      rnd: 'ab12c',
    });
    // The # page travels in the query, not as the URL's own fragment.
    expect(url.hash).toBe('');
  });

  it('leaves out empty values, as count.js does', () => {
    const url = new URL(countUrl('https://x.example/count', { ...data, referrer: '', query: '' }, 'r'));
    expect([...url.searchParams.keys()]).toEqual(['p', 't', 's', 'rnd']);
  });
});

describe('the policy and the endpoint', () => {
  // The policy is a function of the build's count address since
  // 2026-12-02 (src/config/contentPolicy.ts); until then these tests read
  // vite.config.ts as text, where the address was typed. That the build
  // hands the function its own config's address is held on the built page
  // (tests/dzConfigBundle.test.ts).
  const imgSrcOf = (policy: string): string[] => (/img-src ([^;]+)/.exec(policy)?.[1] ?? '').split(' ');

  it('allows images from the count URL, and only that path on the host', () => {
    const policy = contentSecurityPolicy({ countEndpoint: LSPC_ENDPOINT, connect: connectSources() });
    expect(imgSrcOf(policy)).toContain(LSPC_ENDPOINT);
    expect(imgSrcOf(policy)).not.toContain('https://amelia-m.goatcounter.com');
  });

  it('allows no counter host at all where the build has no count address', () => {
    const policy = contentSecurityPolicy({ countEndpoint: null, connect: connectSources() });
    expect(policy).not.toContain('goatcounter');
    expect(imgSrcOf(policy)).toEqual(["'self'", 'data:', 'https://radar.weather.gov', 'https://tiles.arcgis.com', 'https://basemap.nationalmap.gov']);
  });

  it('does not open connect-src or script-src to GoatCounter', () => {
    // connect-src is built from connectSources() and nothing else.
    expect(connectSources().join(' ')).not.toContain('goatcounter');
    const policy = contentSecurityPolicy({ countEndpoint: LSPC_ENDPOINT, connect: connectSources() });
    expect(/connect-src [^;]*/.exec(policy)?.[0]).toBe(`connect-src 'self' ${connectSources().join(' ')}`);
    expect(/script-src [^;]*/.exec(policy)?.[0]).toBe("script-src 'self'");
  });
});
