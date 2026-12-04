/**
 * One station's TAF on aviationweather.gov: the page a TAF read through
 * the relay came from, and where a reader can check it. AWC's TAF page
 * reads `ids` (or `id`) from the query string (its own script, read
 * 2026-09-30).
 *
 * In a file of its own that imports nothing, so the Data health chip's
 * wording (src/domain/sourceProvenance.ts) can build the link without
 * reaching the drop zone's config; src/config/sources.ts hands it on to
 * the cards.
 */
export function awcTafFor(station: string): { label: string; url: string } {
  return { label: `AWC TAF · ${station}`, url: `https://aviationweather.gov/data/taf/?ids=${station}` };
}
