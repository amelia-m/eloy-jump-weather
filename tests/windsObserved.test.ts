import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { WindsAloftPanel } from '../src/components/WindsAloftPanel';
import { SurfaceWindObserved } from '../src/components/SurfaceWindPanel';
import { resolveThresholds } from '../src/config/thresholds';
import { METAR_STATION_OFFSET } from '../src/config/site';
import { normalizeMetar } from '../src/domain/normalize';
import { METAR_FIXTURE } from '../src/api/fixtures/metar';

/* The Wind card (the maintainer, 2026-12-04: the Surface wind card and the
 * report under the Winds aloft table said the same thing, so they became
 * one card, which leads the page). The observed surface wind comes first,
 * naming the station, its distance, the report's time and that it is a
 * report; the forecast table follows under its own heading. Before
 * 2026-12-04 the report sat after the table (2026-10-30). */
const card = (observed: ReturnType<typeof normalizeMetar> | null, withSurface = true) =>
  renderToStaticMarkup(
    createElement(WindsAloftPanel, {
      levels: [{ altitudeFtAgl: 0, altitudeFtMsl: 1182, directionDeg: 200, speedKt: 9, tempC: 10 }],
      source: 'open-meteo',
      validity: { validMs: Date.parse('2026-10-31T03:00:00Z') },
      unit: 'kt',
      onUnitChange: () => {},
      surface: withSurface
        ? createElement(SurfaceWindObserved, { current: observed, thresholds: resolveThresholds('licensed'), label: 'Licensed', unit: 'kt' })
        : null,
    }),
  );

describe('the observed surface wind on the Wind card', () => {
  it('comes first, before the forecast table, naming the station, its distance, the report’s time and wind, as a report', () => {
    const html = card(normalizeMetar({ ...METAR_FIXTURE[0], wdir: 190, wspd: 12, wgst: 22 }));
    const i = html.indexOf('<p class="wind-observed">');
    expect(i).toBeGreaterThan(-1);
    expect(i).toBeLessThan(html.indexOf('<table class="aloft-table">'));
    expect(html.indexOf('>Winds aloft <')).toBeGreaterThan(i);
    const line = html.slice(i, html.indexOf('</p>', i));
    expect(line).toContain(
      `<strong>Observed</strong> at KPMV (${Math.round(METAR_STATION_OFFSET.distanceMi)} mi ${METAR_STATION_OFFSET.compass} of the DZ)`,
    );
    expect(line).toMatch(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d{1,2}:\d{2} (AM|PM), (\d+ days ago|\d+ h( \d+ min)? ago|\d+ min ago|just now):/);
    expect(line).toContain('S (190°) 12 kt, gusting 22 kt');
    expect(line).toContain('The latest report, not a forecast.');
    // The Surface-row note points at it.
    expect(html).toContain('the observed wind is at the top of this card');
  });

  it('says Calm for a calm report, and gives no age before the report has loaded', () => {
    expect(card(normalizeMetar({ ...METAR_FIXTURE[0], wdir: 0, wspd: 0, wgst: null }))).toContain('<strong class="wind-observed-reading">Calm</strong>');
    const empty = card(null);
    expect(empty).toContain('No wind data.');
    expect(empty.slice(empty.indexOf('wind-observed'), empty.indexOf('</p>', empty.indexOf('wind-observed')))).not.toMatch(/ago|just now/);
  });

  it('is left off where the card is given no surface part (the Pilots tab), and its Data line then names the forecast alone', () => {
    const html = card(normalizeMetar({ ...METAR_FIXTURE[0], wdir: 190, wspd: 12, wgst: 22 }), false);
    expect(html).not.toContain('wind-observed');
    expect(html).not.toContain(' · observed: ');
  });
});
