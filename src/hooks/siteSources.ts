/**
 * What the fetch hook and the app decide from this build's stations, each
 * in one named place: which feeds a report can come from, whether a TAF is
 * asked for at all, and the Data health chips made from them. The
 * functions that word the chips are pure and take these as arguments
 * (src/domain/sourceProvenance.ts); here they are given this build's
 * values, once, so the two callers cannot come to differ and a test can
 * call what the page calls. Until 2026-12-02 each caller worked the
 * one-feed flag out for itself, and a change to either passed every test
 * (the review of that day).
 */
import { NBM_STATION } from '../../relay/src/station';
import { USE_FIXTURES } from '../api/http';
import { HAS_BOTH_FEEDS, SITE } from '../config/site';
import { TAF_RELAY_SET } from '../config/tafRelay';
import { deriveProvenance, describeObservationFeed, type SourceProvenance } from '../domain/sourceProvenance';
import { sourcesFetched, type CurrentConditions, type SourceKey, type WeatherSnapshot } from '../domain/types';

/** Whether this build asks for a TAF: only where its config lists a TAF
 *  station. With none, no request is made, Data health has no TAF row and
 *  the Refresh button does not wait on one. */
export const TAF_IS_FETCHED: boolean = SITE.tafStations.length > 0;

/**
 * Whether this build asks the relay for the NBM's bulletins: only where
 * the one station the relay serves them for is the station this build
 * reads its reports from (relay/src/station.ts, `NBM_STATION`), and the
 * relay is set (or the fixtures stand in for it). The relay's address is
 * still LSPC's on every build (scope row 7), and its bulletins are one
 * Nebraska station's: until 2026-12-02 another drop zone's sky table
 * carried them, named only by a station code beside its own (the review
 * of that day). With no bulletin the card draws no NBM row and Data
 * health has no row for one.
 */
export const NBM_IS_FETCHED: boolean = (TAF_RELAY_SET || USE_FIXTURES) && NBM_STATION === SITE.metarStation.id;

/** The sources this build fetches: what a refresh marks as in flight, and
 *  the rows Data health shows. One list for both, so a row cannot wait
 *  on a request that is never made. */
export const FETCHED_SOURCES: readonly SourceKey[] = sourcesFetched(NBM_IS_FETCHED, TAF_IS_FETCHED);

/** Each source's Data health chip, for this build's stations. */
export function siteProvenance(snapshot: WeatherSnapshot): Partial<Record<SourceKey, SourceProvenance>> {
  return deriveProvenance(snapshot, TAF_RELAY_SET, HAS_BOTH_FEEDS, SITE.tafStations[0]?.id);
}

/** The observation's feed chip, for this build's reporting station: the
 *  other feed is named only where the station has one. */
export function siteObservationFeed(current: CurrentConditions, otherObservedAt: number | null | undefined): SourceProvenance {
  return describeObservationFeed(current.source ?? 'nws', current.observedAt, otherObservedAt, HAS_BOTH_FEEDS);
}

/** The feeds this build's reporting station is read from, by name, in the
 *  order they are asked: what a failure of the observation is logged
 *  under, so the log names no feed the page never asks. */
export function siteFeedNames(station: { iemId?: string; nwsId?: string } = SITE.metarStation): string {
  return [...(station.iemId !== undefined ? ['IEM'] : []), ...(station.nwsId !== undefined ? ['NWS'] : [])].join(' and ');
}
