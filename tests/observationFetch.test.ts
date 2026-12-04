import { describe, expect, it } from 'vitest';
import { fetchObservation } from '../src/api/iem';
import { USE_FIXTURES } from '../src/api/http';
import { IEM_CURRENT_FIXTURE } from '../src/api/fixtures/iemCurrent';
import { OBSERVATION_FIXTURE } from '../src/api/fixtures/observation';
import { normalizeIemCurrent } from '../src/domain/iem';
import { normalizeNwsObservation } from '../src/domain/normalize';
import { SITE } from '../src/config/site';
import type { CurrentConditions } from '../src/domain/types';
import { itLspc } from './support/lspc';

const nwsFixture = normalizeNwsObservation(OBSERVATION_FIXTURE, 'KPMV')!;
const iemFixture = normalizeIemCurrent(IEM_CURRENT_FIXTURE.data![0], 'KPMV')!;

describe('fetchObservation', () => {
  itLspc('shows IEM’s fixture report in fixture mode, with NWS’s older one beside it', async () => {
    expect(USE_FIXTURES).toBe(true);
    const r = await fetchObservation(SITE.metarStation);
    expect(r.current.source).toBe('iem');
    expect(r.otherObservedAt).toBe(nwsFixture.observedAt);
    expect(r.current.observedAt).toBeGreaterThan(nwsFixture.observedAt);
  });

  it('keeps the fixture report the same weather as NWS’s, so advisories do not change with the feed', () => {
    const same = (c: CurrentConditions) => ({
      wind: c.wind,
      skyLayers: c.skyLayers,
      ceilingFtAgl: c.ceilingFtAgl,
      tempC: c.tempC,
      dewpointC: c.dewpointC,
      altimeterInHg: c.altimeterInHg,
      visibilitySm: c.visibilitySm,
      skyDecode: c.skyDecode,
    });
    expect(same(iemFixture)).toEqual(same(nwsFixture));
  });

  itLspc('shows NWS when IEM fails, and keeps the IEM error for the log', async () => {
    const boom = new Error('IEM down');
    const r = await fetchObservation(SITE.metarStation, {
      iem: () => Promise.reject(boom),
      nws: () => Promise.resolve(nwsFixture),
    });
    expect(r.current.source).toBe('nws');
    expect(r.otherObservedAt).toBeNull();
    expect(r.iemError).toBe(boom);
  });

  itLspc('rejects, naming both, only when neither feed has a report', async () => {
    await expect(
      fetchObservation(SITE.metarStation, {
        iem: () => Promise.reject(new Error('timeout')),
        nws: () => Promise.resolve(null),
      }),
    ).rejects.toThrow('IEM: timeout; NWS: NWS had no report');
  });

  itLspc('asks IEM with its own id and network, and NWS with the ICAO id', async () => {
    const asked: string[] = [];
    await fetchObservation(SITE.metarStation, {
      iem: (id, net, st) => (asked.push(`iem ${id} ${net} ${st}`), Promise.resolve(iemFixture)),
      nws: (st) => (asked.push(`nws ${st}`), Promise.resolve(null)),
    });
    expect(asked).toEqual(['iem PMV NE_ASOS KPMV', 'nws KPMV']);
  });

  it('asks only NWS for a station with no IEM feed, and shows its report', async () => {
    const asked: string[] = [];
    const r = await fetchObservation(
      { id: 'KXYZ', nwsId: 'KXYZ' },
      {
        iem: (id) => (asked.push(`iem ${id}`), Promise.resolve(iemFixture)),
        nws: (st) => (asked.push(`nws ${st}`), Promise.resolve(nwsFixture)),
      },
    );
    expect(asked).toEqual(['nws KXYZ']);
    expect(r.current.source).toBe('nws');
    expect(r.otherObservedAt).toBeNull();
  });

  it('asks only IEM for a station with no NWS feed', async () => {
    const asked: string[] = [];
    const r = await fetchObservation(
      { id: 'KXYZ', iemId: 'XYZ', iemNetwork: 'AZ_ASOS' },
      {
        iem: (id, net, st) => (asked.push(`iem ${id} ${net} ${st}`), Promise.resolve(iemFixture)),
        nws: (st) => (asked.push(`nws ${st}`), Promise.resolve(nwsFixture)),
      },
    );
    expect(asked).toEqual(['iem XYZ AZ_ASOS KXYZ']);
    expect(r.current.source).toBe('iem');
    expect(r.otherObservedAt).toBeNull();
  });

  it('when a one-feed station has no report, names the feed that was asked and not the other', async () => {
    // Until 2026-12-02 the message read "IEM: IEM is not one of this
    // station's feeds; NWS: NWS had no report": Data health's METAR error
    // then named a feed the page never asks, beside the one that failed.
    const failure = async (station: Parameters<typeof fetchObservation>[0], deps: Parameters<typeof fetchObservation>[1]): Promise<string> =>
      fetchObservation(station, deps).then(
        () => 'a report',
        (e: Error) => e.message,
      );
    expect(await failure({ id: 'KXYZ', nwsId: 'KXYZ' }, { iem: () => Promise.resolve(iemFixture), nws: () => Promise.resolve(null) })).toBe('NWS: NWS had no report');
    expect(
      await failure({ id: 'KXYZ', iemId: 'XYZ', iemNetwork: 'AZ_ASOS' }, { iem: () => Promise.reject(new Error('HTTP 500 from IEM')), nws: () => Promise.resolve(nwsFixture) }),
    ).toBe('IEM: HTTP 500 from IEM');
    // Both feeds asked, both failing: both named, as before.
    expect(
      await failure(
        { id: 'KXYZ', iemId: 'XYZ', iemNetwork: 'AZ_ASOS', nwsId: 'KXYZ' },
        { iem: () => Promise.resolve(null), nws: () => Promise.reject(new Error('HTTP 503 from api.weather.gov')) },
      ),
    ).toBe('IEM: IEM had no report; NWS: HTTP 503 from api.weather.gov');
  });
});
