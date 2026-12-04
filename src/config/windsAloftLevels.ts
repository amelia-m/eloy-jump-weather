/**
 * The altitudes the winds-aloft table shows. A value of the app's, not of
 * any drop zone, in a file of its own that imports nothing: the comparison
 * of forecast models (src/domain/modelCompare.ts) reads it, and a module
 * under src/domain/ may not reach the drop zone's config to get it (the
 * review of 2026-12-02; src/config/site.ts hands it on to everything else).
 */

/** Jump-run / drift altitudes (ft AGL) shown in the winds-aloft panel:
 *  surface, 500 ft, then 1,000-ft steps to 13,000 ft (covers C-182 exit
 *  altitudes). The 500 ft row is the landing pattern's altitude, and it is
 *  bracketed by real samples: Open-Meteo's 120 and 180 m winds
 *  (OPEN_METEO_HEIGHT_LEVELS_M), with 975 hPa among them on some days, so the
 *  row is interpolated, not extrapolated. */
export const WINDS_ALOFT_LEVELS_AGL: readonly number[] = [
  0,
  500,
  ...Array.from({ length: 13 }, (_, i) => (i + 1) * 1000),
];
