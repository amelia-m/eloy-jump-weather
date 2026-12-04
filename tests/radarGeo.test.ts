import { describe, expect, it } from 'vitest';
import { radarImageFraction } from '../src/domain/radarGeo';
import { DZ_ON_RADAR_IMAGE, RADAR_IMAGE_GEOREF } from '../src/config/site';
import { itLspc } from './support/lspc';

// The radar the measurement was made on, and the drop zone it placed, by
// their own coordinates (LSPC's radar and point): `radarImageFraction`
// takes both as arguments, so these read the same under any config. They
// were `SITE`'s until 2026-12-02, when `SITE` came to follow the config a
// run is started for; that LSPC's config still holds these two is
// tests/dzConfigLspc.test.ts.
const KOAX = { lat: 41.3203, lon: -96.3667 };
const LSPC_POINT = { lat: 40.8703, lon: -96.1085 };

/**
 * The georeferencing in RADAR_IMAGE_GEOREF was measured by registering
 * KOAX_loop.gif against county geometry from api.weather.gov (see the doc
 * comment there). These assert the config still reproduces that measurement:
 * the fit put the DZ at pixel (336.05, 340.85) of the 600x550 image, and the
 * radar itself at (300.08, 282.79).
 *
 * They are not a check on NWS — if the product's extent changes these still
 * pass and the marker is silently wrong. They catch the code drifting from the
 * measurement, which is the part this repository controls.
 */
describe('radar image georeferencing reproduces the measurement', () => {
  it('puts the drop zone where the registration put it', () => {
    const f = radarImageFraction(LSPC_POINT.lat, LSPC_POINT.lon, KOAX, RADAR_IMAGE_GEOREF);
    expect(f).not.toBeNull();
    // Half a pixel of the measured position, in each axis.
    expect(f!.x * 600).toBeCloseTo(336.05, 0);
    expect(f!.y * 550).toBeCloseTo(340.85, 0);
  });

  it('puts the radar site where the registration put it', () => {
    const f = radarImageFraction(KOAX.lat, KOAX.lon, KOAX, RADAR_IMAGE_GEOREF);
    expect(f).not.toBeNull();
    expect(f!.x * 600).toBeCloseTo(300.08, 0);
    expect(f!.y * 550).toBeCloseTo(282.79, 0);
  });

  /* The obvious assumption — that a single-site image is centred on its radar
   * — is wrong in latitude, and fitting it that way was off by 8 px at the
   * 90th percentile. If someone "simplifies" centreLatOffsetDeg to zero this
   * fails rather than quietly moving the marker ~7 km north. */
  it('does not place the radar at the centre of the image', () => {
    const f = radarImageFraction(KOAX.lat, KOAX.lon, KOAX, RADAR_IMAGE_GEOREF);
    expect(f!.x).toBeCloseTo(0.5, 5); // centred in longitude
    expect(f!.y).toBeGreaterThan(0.51); // but sits below centre
  });

  itLspc('exports a usable position for the drop zone', () => {
    expect(DZ_ON_RADAR_IMAGE).not.toBeNull();
    expect(DZ_ON_RADAR_IMAGE!.x).toBeGreaterThan(0);
    expect(DZ_ON_RADAR_IMAGE!.x).toBeLessThan(1);
  });
});

describe('no marker where there is nothing to mark', () => {
  it('returns null well outside the bbox', () => {
    // Denver, ~500 mi west: on the same latitudes, nowhere near the image.
    expect(radarImageFraction(39.74, -104.99, KOAX, RADAR_IMAGE_GEOREF)).toBeNull();
  });

  it('returns null just past each edge but a position just inside', () => {
    const half = RADAR_IMAGE_GEOREF.spanDeg / 2;
    const centreLat = KOAX.lat + RADAR_IMAGE_GEOREF.centreLatOffsetDeg;
    expect(radarImageFraction(centreLat, KOAX.lon - half - 0.01, KOAX, RADAR_IMAGE_GEOREF)).toBeNull();
    expect(radarImageFraction(centreLat, KOAX.lon + half - 0.01, KOAX, RADAR_IMAGE_GEOREF)).not.toBeNull();
  });

  /* The header and footer bars are drawn over the map, so a point can be
   * inside the bbox and still have nothing under it but NWS chrome. A marker
   * there would sit over the logo or the colour scale, pointing at nothing. */
  it('returns null under the header and footer bars', () => {
    const half = RADAR_IMAGE_GEOREF.spanDeg / 2;
    const centreLat = KOAX.lat + RADAR_IMAGE_GEOREF.centreLatOffsetDeg;
    const nearTop = centreLat + half * 0.99; // inside the bbox, behind the header
    const nearBottom = centreLat - half * 0.99;
    expect(radarImageFraction(nearTop, KOAX.lon, KOAX, RADAR_IMAGE_GEOREF)).toBeNull();
    expect(radarImageFraction(nearBottom, KOAX.lon, KOAX, RADAR_IMAGE_GEOREF)).toBeNull();
  });
});

describe('a radar beside the 180th meridian', () => {
  // Made-up positions: a radar at 179.5 E and points a degree either side.
  const radar = { lat: 52, lon: 179.5 };
  const centreLat = radar.lat + RADAR_IMAGE_GEOREF.centreLatOffsetDeg;

  it('places a point just across the meridian by the short way round, not 359 degrees off the image', () => {
    const east = radarImageFraction(centreLat, -179.5, radar, RADAR_IMAGE_GEOREF);
    expect(east).not.toBeNull();
    expect(east!.x).toBeCloseTo(0.5 + 1 / RADAR_IMAGE_GEOREF.spanDeg, 6);
    const west = radarImageFraction(centreLat, 178.5, radar, RADAR_IMAGE_GEOREF);
    expect(west!.x).toBeCloseTo(0.5 - 1 / RADAR_IMAGE_GEOREF.spanDeg, 6);
  });

  it('still places nothing for a point half a world away', () => {
    expect(radarImageFraction(centreLat, 0, radar, RADAR_IMAGE_GEOREF)).toBeNull();
    expect(radarImageFraction(centreLat, -0.5, radar, RADAR_IMAGE_GEOREF)).toBeNull();
  });
});
