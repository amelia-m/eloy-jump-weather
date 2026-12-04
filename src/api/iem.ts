import { fetchJson, USE_FIXTURES } from './http';
import { fetchLatestObservation } from './nws';
import { chooseObservation, normalizeIemCurrent, type RawIemCurrents } from '../domain/iem';
import type { CurrentConditions } from '../domain/types';
import { IEM_CURRENT_FIXTURE } from './fixtures/iemCurrent';

export const IEM_BASE = import.meta.env.VITE_IEM_BASE ?? 'https://mesonet.agron.iastate.edu';

/** The Iowa Environmental Mesonet's current observation for a station, or
 *  null when it answered without one. */
export async function fetchIemCurrent(
  iemId: string,
  network: string,
  stationId: string,
): Promise<CurrentConditions | null> {
  const data = USE_FIXTURES
    ? IEM_CURRENT_FIXTURE
    : await fetchJson<RawIemCurrents>(
        `${IEM_BASE}/api/1/currents.json?station=${encodeURIComponent(iemId)}&network=${encodeURIComponent(network)}`,
      );
  const rec = data?.data?.find((r) => r.station === iemId) ?? data?.data?.[0];
  return rec ? normalizeIemCurrent(rec, stationId) : null;
}

export interface ObservationResult {
  current: CurrentConditions;
  /** When the feed that was not shown had its report taken; null when it
   *  failed or answered nothing. */
  otherObservedAt: number | null;
  /** Why a feed contributed nothing, for the source log. */
  iemError: unknown;
  nwsError: unknown;
}

/** The two fetches, injectable so the choice and its failure handling can be
 *  tested without the network (tests run in fixture mode). */
interface ObservationDeps {
  iem: (iemId: string, network: string, stationId: string) => Promise<CurrentConditions | null>;
  nws: (stationId: string) => Promise<CurrentConditions | null>;
}

const defaultObservationDeps: ObservationDeps = { iem: fetchIemCurrent, nws: fetchLatestObservation };

/**
 * Both feeds at once, the newer report shown (see chooseObservation). Rejects
 * only when neither has a report, so the card keeps its last one and Data
 * health says why.
 *
 * A feed the station's config does not list (no `iemId` and `iemNetwork`,
 * or no `nwsId`) is not asked: some stations are served by one feed only,
 * and a request for a station a feed does not carry is a failure every
 * two minutes that says nothing about the weather.
 */
export async function fetchObservation(
  station: { id: string; iemId?: string; iemNetwork?: string; nwsId?: string },
  deps: ObservationDeps = defaultObservationDeps,
): Promise<ObservationResult> {
  const { iemId, iemNetwork, nwsId } = station;
  const askIem = iemId !== undefined && iemNetwork !== undefined;
  const [iem, nws] = await Promise.allSettled([
    askIem ? deps.iem(iemId, iemNetwork, station.id) : Promise.resolve(null),
    nwsId !== undefined ? deps.nws(nwsId) : Promise.resolve(null),
  ]);
  const iemCur = iem.status === 'fulfilled' ? iem.value : null;
  const nwsCur = nws.status === 'fulfilled' ? nws.value : null;
  const askNws = nwsId !== undefined;
  const iemError = iem.status === 'rejected' ? iem.reason : iemCur ? null : new Error(askIem ? 'IEM had no report' : 'IEM is not one of this station’s feeds');
  const nwsError =
    nws.status === 'rejected' ? nws.reason : nwsCur ? null : new Error(askNws ? 'NWS had no report' : 'NWS is not one of this station’s feeds');
  const chosen = chooseObservation(iemCur, nwsCur);
  if (!chosen) {
    const msg = (e: unknown): string => (e instanceof Error ? e.message : String(e));
    // Only the feeds that were asked: this message is Data health's METAR
    // error, and for a station one feed serves it named the other beside
    // it ("IEM: IEM is not one of this station's feeds; NWS: HTTP 503"),
    // as though both had been tried.
    throw new Error([...(askIem ? [`IEM: ${msg(iemError)}`] : []), ...(askNws ? [`NWS: ${msg(nwsError)}`] : [])].join('; '));
  }
  return { current: chosen.current, otherObservedAt: chosen.otherObservedAt, iemError, nwsError };
}
