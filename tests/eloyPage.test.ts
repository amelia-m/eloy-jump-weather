import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { appAt, textOf } from './support/appAt';

/* The pieces that make the page built for Skydive Arizona's config safe to
 * show (the maintainer, 2026-12-03 and 12-04): its own title and banner
 * names, one bold statement at the head of every page that it is not the
 * drop zone's, none of LSPC's waiver tiers or facts, and the Drift card's
 * airspeed box opening on the config's labelled Twin Otter figure. */

vi.mock('../src/config/dz', async (original) =>
  (await import('./support/dzMock')).mockedDz(
    await original<typeof import('../src/config/dz')>(),
    (await import('../src/config/dz/sdaz.json')).default,
  ),
);

const STATEMENT =
  'Unofficial: not run by, affiliated with or approved by Skydive Arizona. Their staff, briefings and posted rules always come first.';

describe('the page built for Skydive Arizona’s config', () => {
  it('heads every dashboard page with the statement, in bold, and the Eloy heading', async () => {
    for (const hash of ['', '#pilots']) {
      const html = await appAt(hash);
      expect(html).toContain(`<p class="page-statement"><strong>${STATEMENT}</strong></p>`);
      expect(html).toMatch(/<h1>Eloy Jump Weather \(unofficial\)<\/h1>/);
      expect(html).not.toMatch(/<h1>LSPC Weather<\/h1>/);
    }
  });

  it('carries the temporary beta notice in the banner on the dashboard, and heads the pages behind it', async () => {
    const beta = 'In beta: this page is new and still being built and checked. Expect changes, and gaps.';
    for (const hash of ['', '#pilots']) expect(await appAt(hash)).toContain(`<p class="build-notice-beta">${beta}</p>`);
    expect(await appAt('#about')).toContain(`<p class="beta-notice">${beta}</p>`);
  });

  it('says on About who the maintainer is: a new A-license holder, not an instructor (her word, 2026-12-05)', async () => {
    expect(textOf(await appAt('#about'))).toContain('The maintainer is a newly licensed skydiver (USPA A-126055), not an instructor, S&TA or coach.');
  });

  it('lists none of LSPC’s research pages or its talk, in the footer or on About', async () => {
    for (const hash of ['', '#about']) {
      const html = await appAt(hash);
      for (const page of ['#parity', '#wind-errors', 'ceiling-errors/index.html', 'talk/index.html']) {
        expect(html, `${hash} ${page}`).not.toContain(`href="${page.startsWith('#') ? '' : '/'}${page}"`);
      }
      expect(textOf(html)).not.toContain('How this was built');
    }
  });

  it('shows the general wing loading card on the Canopy tab, none of LSPC’s rigs or PD’s chart', async () => {
    const text = textOf(await appAt('#canopy'));
    expect(text).toContain('Exit weight & wing loading');
    expect(text).toContain('any canopy');
    expect(text).not.toContain('Navigator');
    expect(text).not.toContain('student rig');
    expect(text).toContain('Canopy Risk Quotient');
  });

  it('works the general card’s exit weight and wing loading from what is entered, and judges neither', async () => {
    const { GeneralWingLoadingPanel } = await import('../src/components/WingLoadingPanel');
    const text = textOf(renderToStaticMarkup(createElement(GeneralWingLoadingPanel, { initial: { bodyLb: 180, gearLb: 25, areaSqFt: 190 } })));
    expect(text).toMatch(/Exit weight\s*205 lb \(93 kg\)/);
    expect(text).toMatch(/Wing loading\s*1\.08 lb\/sq ft/);
    expect(text).not.toMatch(/lb (over|under)|\bsafe\b|\btoo\b|\bat it\b/i);
  });

  it('lists the Eloy grocery store under Near the DZ, by road and in a straight line worked from the two points', async () => {
    const text = textOf(await appAt('#about'));
    expect(text).toContain('Near the DZ');
    // IGA's point for the store against the config's reference point: 4.2 mi
    // at 155°, SSE on a 16-point compass.
    expect(text).toMatch(/Rccm Foodtown IGA Market\s*: a grocery store at 13 North Santa Cruz, Eloy, in IGA’s store list, 5\.4 mi by road \(4\.2 mi SSE in a straight line\)/);
    expect(text).toContain('OpenStreetMap contributors');
    expect(text).toMatch(/Sun Life Health, Eloy: pharmacy\s*: the pharmacy at Sun Life’s Eloy clinic, 205 N\. Stuart Blvd\., its hours on the page, 5\.2 mi by road \(4\.0 mi SSE in a straight line\)/);
    // The hospital page's own map pin: 5.1 mi at 159°.
    expect(text).toMatch(/Exceptional Community Hospital, Eloy\s*: a hospital with an emergency room at 340 E Milligan Rd\., open 24\/7 by its own page, 6\.1 mi by road \(5\.1 mi SSE in a straight line\)/);
    // The Census geocoder's point for Banner's address: 9.2 mi at 304°.
    expect(text).toMatch(/Banner Casa Grande Medical Center\s*: a hospital at 1800 E Florence Blvd\., Casa Grande, 14\.6 mi by road \(9\.2 mi NW in a straight line\)/);
  });

  it('gives each nearby place a directions link to its own point', async () => {
    const html = await appAt('#about');
    const sdaz = (await import('../src/config/dz/sdaz.json')).default;
    const links = [...html.matchAll(/href="(https:\/\/www\.google\.com\/maps\/dir\/[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));
    expect(links).toEqual(
      sdaz.nearby.map((p) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat}%2C${p.lon}&travelmode=driving`),
    );
  });

  it('opens the dashboard, not an empty research page, at #parity and #wind-errors', async () => {
    for (const hash of ['#parity', '#wind-errors']) {
      const html = await appAt(hash);
      expect(html, hash).toMatch(/<h1>Eloy Jump Weather \(unofficial\)<\/h1>/);
      expect(html, hash).not.toContain('<h1>How different from other sources</h1>');
      expect(html, hash).not.toMatch(/<h1>How far the wind forecasts/);
    }
  });

  it('names Skydive Arizona, not LSPC, as not having endorsed the page', async () => {
    const text = textOf(await appAt(''));
    // The statement names Skydive Arizona, so the note does not again.
    expect(text).toContain('Not endorsed by USPA, or by any instructor or S&TA');
    expect(text).toContain('not run by, affiliated with or approved by Skydive Arizona');
    expect(text).not.toContain('USPA, LSPC');
    expect(text).not.toContain('club wind tiers are transcribed');
  });

  it('offers no LSPC waiver and states no LSPC fact', async () => {
    const text = textOf(await appAt(''));
    expect(text).not.toContain('LSPC waiver');
    expect(text).not.toContain('No student rig at LSPC');
    expect(text).not.toContain('LSPC’s Cessna 182s');
  });

  it('opens the Drift card’s airspeed box on the Twin Otter’s 80 kt, saying it is not Skydive Arizona’s figure', async () => {
    const { ExitSeparation } = await import('../src/components/ExitSeparation');
    const levels = [
      { altitudeFtAgl: 0, altitudeFtMsl: 1510, directionDeg: 200, speedKt: 8, tempC: 20 },
      { altitudeFtAgl: 13000, altitudeFtMsl: 14510, directionDeg: 250, speedKt: 30, tempC: -10 },
    ];
    const html = renderToStaticMarkup(createElement(ExitSeparation, { levels, exitFtAgl: 13000 }));
    expect(html).toMatch(/<input[^>]*value="80"/);
    expect(textOf(html)).toContain(
      '80 kt is a typical Twin Otter jump-run airspeed (DiverDriver); Skyvans fly 75 to 95 kt by weight. Not Skydive Arizona’s figure: enter your aircraft’s.',
    );
    expect(textOf(html)).not.toContain('LSPC');
    expect(textOf(html)).not.toContain('NaN');
    expect(html).toContain('<a href="https://diverdriver.com/dehavilland-twin-otter/" target="_blank" rel="noopener noreferrer">DiverDriver, DHC-6 Twin Otter page</a>, read 2026-12-04)');
  });
});
