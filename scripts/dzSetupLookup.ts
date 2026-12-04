/**
 * The setup lookup's requests, in the order they depend on each other, with
 * the asking itself passed in: scripts/dzSetup.ts gives it the network
 * (`networkGet`, below), the tests give it the answers saved under
 * tests/fixtures/dzSetup/. What each answer means is src/domain/dzSetup.ts's;
 * this file only decides what to ask next.
 *
 * Two rounds. The first finds the candidates: the point, the gridpoint's
 * station list (whose address the point's answer gives), IEM's network and
 * newest reports for each state in reach, the TAF location codes, the
 * radar sites and USGS's elevation for each pin, then the newest TAF
 * product for each candidate with a code or a mark, since a code alone is
 * not a TAF. The second asks only about the stations the rule lists: each
 * by name at the NWS API, and two days of their reports.
 *
 * A request that fails is kept as a failed answer and the rest go on: one
 * source down must not cost a drop zone the others.
 */
import {
  buildDzSetup,
  cadenceWindow,
  dzSetupUrls,
  keptAnswer,
  selectStations,
  slimAnswer,
  STATION_RULE,
  statesAround,
  tafCandidates,
  stationCandidates,
  type Answer,
  type DzSetupAnswers,
  type DzSetupRequest,
  type DzSetupResult,
  type IemStateAnswers,
  type Pin,
  type RawEpqs,
  type RawIemNetwork,
  type RawIemNetworkCurrents,
  type RawNwsObservation,
  type RawNwsObservationList,
  type RawNwsPoint,
  type RawNwsStationList,
  type RawProduct,
  type RawProductList,
  type RawRadarStations,
  type RawTafLocations,
  type SourceKind,
  type StationRule,
  type TafCheckAnswers,
} from '../src/domain/dzSetup';
import { fetchWithRetry } from './liveFetch';

/** One request: a URL in, its outcome out, never a throw. */
export type Get = (url: string, as: 'json' | 'text') => Promise<Answer>;

/** A generic client name, as api.weather.gov asks of scripts. No person's
 *  name or address in it: the lookup is run by whoever sets a drop zone
 *  up, and must not send its author's. */
export const USER_AGENT = 'dz-setup-lookup';
const TIMEOUT_MS = 30_000;

/** One request over the network, its outcome as an answer: a refusal, a
 *  timeout or a body that will not parse is the source failing, kept with
 *  its reason, and never a throw that would end the run and take the
 *  other sources' answers with it. Tried once more on a timeout, a reset
 *  or a gateway error, as the live checks are (liveFetch.ts); any other
 *  status is the answer. */
export const networkGet: Get = async (url, as) => {
  const readAt = new Date().toISOString();
  try {
    const res = await fetchWithRetry(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/geo+json, application/ld+json, application/json, text/plain, */*' } }, TIMEOUT_MS);
    if (!res.ok) return { url, readAt, status: res.status, ok: false, error: `HTTP ${res.status}` };
    try {
      return { url, readAt, status: res.status, ok: true, data: as === 'text' ? await res.text() : await res.json() };
    } catch {
      return { url, readAt, status: res.status, ok: false, error: 'answered with a body that is not JSON' };
    }
  } catch (err) {
    const cause = (err as { cause?: { code?: string; message?: string } } | null)?.cause;
    return { url, readAt, status: null, ok: false, error: `${err instanceof Error ? err.message : String(err)}${cause?.code ? ` (${cause.code})` : cause?.message ? ` (${cause.message})` : ''}` };
  }
};

/** The saved form of a run: what was asked for and every answer by its
 *  address, cut to the fields the lookup reads (`slimAnswer`). Replaying it
 *  through `lookUpDzSetup` gives the run's result again. */
export interface SavedAnswers {
  request: DzSetupRequest;
  asked: Record<string, Answer>;
}

/** A getter that answers from a saved run and fails any address the run
 *  did not ask, so a lookup that starts asking something new shows as a
 *  failed source in the tests and not as a silent gap. */
export const replay =
  (saved: SavedAnswers): Get =>
  async (url) =>
    saved.asked[url] ?? { url, readAt: new Date(saved.request.nowMs).toISOString(), status: null, ok: false, error: 'not in the saved answers' };

/** The NWS API is asked a few stations at a time, not all at once: a
 *  burst of thirty requests is what its rate limit is for. */
const AT_ONCE = 4;

async function each<T, R>(items: readonly T[], fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += AT_ONCE) out.push(...(await Promise.all(items.slice(i, i + AT_ONCE).map(fn))));
  return out;
}

export const REFERENCE_PIN = 'Reference point';

export async function lookUpDzSetup(
  request: DzSetupRequest,
  get: Get,
  rule: StationRule = STATION_RULE,
): Promise<{ result: DzSetupResult; answers: DzSetupAnswers; saved: SavedAnswers }> {
  const asked: Record<string, Answer> = {};
  const ask = async <T>(kind: SourceKind, url: string): Promise<Answer<T>> => {
    const raw = await get(url, kind === 'iemReports' ? 'text' : 'json');
    const slim: Answer = raw.ok ? { ...raw, data: slimAnswer(kind, raw.data) } : raw;
    asked[url] = slim;
    return keptAnswer<T>(kind, slim);
  };

  // Round one: the place and the candidates.
  const point = await ask<RawNwsPoint>('point', dzSetupUrls.point(request));
  const stationsUrl = point.ok ? point.data.properties?.observationStations : undefined;
  const nwsStations = stationsUrl ? await ask<RawNwsStationList>('nwsStations', stationsUrl) : null;

  const iem: IemStateAnswers[] = await each(statesAround(request, point, nwsStations, rule), async (state) => ({
    state,
    network: await ask<RawIemNetwork>('iemNetwork', dzSetupUrls.iemNetwork(state)),
    currents: await ask<RawIemNetworkCurrents>('iemCurrents', dzSetupUrls.iemCurrents(state)),
  }));

  const [tafLocations, radarStations] = await Promise.all([
    ask<RawTafLocations>('tafLocations', dzSetupUrls.tafLocations()),
    ask<RawRadarStations>('radarStations', dzSetupUrls.radarStations()),
  ]);

  const pins: Pin[] = [{ name: REFERENCE_PIN, lat: request.lat, lon: request.lon }, ...request.pins];
  const elevations = await each(pins, async (pin) => ({ pin, answer: await ask<RawEpqs>('elevation', dzSetupUrls.elevation(pin)) }));

  const candidates = stationCandidates(request, nwsStations, iem, tafLocations);
  const tafChecks: TafCheckAnswers[] = await each(tafCandidates(candidates, rule), async (c) => {
    const newest = await ask<RawProductList>('tafNewest', dzSetupUrls.tafNewest(c.tafCode));
    const productUrl = newest.ok ? newest.data['@graph']?.[0]?.['@id'] : undefined;
    return { id: c.id, newest, product: productUrl ? await ask<RawProduct>('tafProduct', productUrl) : null };
  });

  // Round two: only the stations the rule lists.
  const { listed } = selectStations({ request, nwsStations, iem, tafLocations, tafChecks }, rule);
  const nwsByName = await each(listed, async (c) => ({ id: c.id, answer: await ask<RawNwsObservation>('nwsLatest', dzSetupUrls.nwsLatest(c.id)) }));

  const window = cadenceWindow(request.nowMs, rule);
  const atIem = listed.filter((c) => c.iemId && c.inIemNetwork);
  const iemReports = atIem.length ? await ask<string>('iemReports', dzSetupUrls.iemReports(atIem.map((c) => c.iemId as string), window)) : null;
  const nwsReports = await each(
    listed.filter((c) => !(c.iemId && c.inIemNetwork)),
    async (c) => ({ id: c.id, answer: await ask<RawNwsObservationList>('nwsReports', dzSetupUrls.nwsReports(c.id, window)) }),
  );

  const answers: DzSetupAnswers = { request, point, nwsStations, iem, tafLocations, tafChecks, radarStations, elevations, nwsByName, iemReports, nwsReports };
  return { result: buildDzSetup(answers, rule), answers, saved: { request, asked } };
}
