# The setup lookup: which free sources serve a point (2026-12-02)

Lane C of docs/dz-build-brief-2026-12-02.md: the template plan's setup command, as far as it stands on its own. Given a point it lists what NWS, IEM and USGS hold for it and chooses nothing. It replaces the by-hand `scripts/dzSourceSurvey.py`, which is left as it was.

## Running it

`npx tsx scripts/dzSetup.ts --lat 32.80482 --lon -111.57939 --name "Skydive Arizona" --pin "North:32.80612,-111.58155" --out dz-setup.json` (in the sandbox, with `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt` before it). `--pin NAME:LAT,LON` repeats; `--states AZ,CA` adds states to ask IEM about; `--save-answers FILE` writes every answer in the form the tests replay. It prints one table and writes the same result as JSON. Exit 0 when every source answered, 1 when any did not (both outputs are still written and say which), 2 for a bad command line. 39 requests for Eloy and 52 for LSPC on 2026-12-02, about 20 seconds, to `api.weather.gov`, `mesonet.agron.iastate.edu` and `epqs.nationalmap.gov` only; none to Open-Meteo.

## Where the code is

- `src/domain/dzSetup.ts`: pure. The candidates (the union of the NWS gridpoint's list and IEM's ASOS network for each state in reach), the station rule, the TAF check, the cadence, the result, the printed table.
- `scripts/dzSetupLookup.ts`: which request follows which, with the asking passed in (`networkGet` for a live run, `replay` for saved answers).
- `scripts/dzSetup.ts`: the command line.
- `tests/dzSetup.test.ts` on `tests/fixtures/dzSetup/`: every answer of two live runs of 2026-12-02 (01:13Z and 01:14Z), for Skydive Arizona's reference point and for LSPC's `SITE.dz`, cut to the fields the lookup reads (`slimAnswer`) with no record dropped (149 KB and 224 KB); and the newest 12 of 112 NWS observations for KP08, the one trimmed list.

## What the rule lists

The nearest five reporting stations and the nearest five TAFs, plus any other within 30 mi (reports) or 75 mi (TAFs), nothing past 150 mi (settled 2026-11-30, docs/dz-template-plan.md). For each: distance and 16-point bearing from the reference point, elevation and its difference from the point's by each feed's own figure, which lists hold it, what the NWS API said when asked for it by name, IEM's newest report, whether NWS issues a TAF for it, and from two days of reports how many, at which minutes, the commonest gap, hours with a report, and how many carried a gust group, a sky group, the tenths-of-a-degree temperature group and TSNO. Also the forecast office, grid, zones, time zone, NWS's radar site and the three nearest by distance, USGS's elevation for each pin, the NWS list's non-METAR stations (RAWS, MesoWest) apart, and one line per source saying what it held or why it failed.

## What the live answers showed (2026-12-02, about 01:15Z)

1. **A key in NWS's TAF location list is not one airport.** The keys are three letters with the region's prefix dropped: `ADU` is PADU (issued by PAFC) and `HJH` is PHJH (PHFO). The plan's step 6 ("a kept station issues an NWS TAF when its id without K is a key") gives KADU (Audubon, Iowa, 84 mi) and KHJH (Hebron, Nebraska, 92 mi) a TAF at LSPC's point, the third and fourth nearest. The lookup counts a TAF only when the newest product under the code opens with the station's own identifier; IEM's `HASTAF` mark agreed with that for all 14 candidates at LSPC and all 9 at Eloy.
2. **At the reference point the fifth reporting station is KAVQ (34.5 mi), not KCHD (34.8 mi).** The survey's point was 0.44 mi to the west-north-west, where the two were the other way round (34.8 and 34.5). KP08 is 12.7 mi (survey 12.9) and KCGZ 15.0 mi (survey 14.6) for the same reason. The grid cell is PSR 174,27 (survey's point: 173,27).
3. **What the NWS API serves by name changes by the hour.** KP08 and KAVQ, outside the gridpoint's list, answered; KMZJ answered 404, as in the survey. But the survey got report text and a null wind for both; this run got no text for either, a decoded wind for KP08 and none for KAVQ. At 01:22Z the API's newest observation was an hour older than IEM's at KP08, KA39 and KAVQ.
4. **The NWS API held fewer of KP08's reports than IEM.** Over the same two days, 112 observations (99 with text) against IEM's 144. For KCGZ, an ASOS it serves from the five-minute feed, 204 observations of which 30 carried text.
5. **The two lists disagree on where and how high a station is.** Positions up to 1.03 mi apart (KSDL), elevations by 79 ft (KSDL, 1,509 at IEM and 1,430 in the NWS list), 67 ft (KOFF, 980 and 1,047) and 59 ft (KLNK, 1,155 and 1,214). The NWS list gives many positions to the whole minute of arc. The table prints both elevations and both differences; distances use IEM's position where it has one. Which is right was not checked; the FAA's published field elevation would settle each.
6. **USGS gives 1,165 ft at LSPC's `SITE.dz`, where the app has 1,182 ft**, and 1,156 ft at `SITE.gpsPin` (1 m data, acquired "1/5/2020" as the service writes it). For KPMV the app has 1,204 ft, the NWS list 1,201 and IEM 1,198. For the maintainer: nothing was changed.
7. **KP08 reports every 20 minutes round the clock, in whole degrees:** 144 reports at :00, :20 and :40, no tenths group in any, a gust group in 10, no sky group in 4, TSNO in 1. KCGZ reports hourly at :56 with the tenths group in all 48.
8. **USGS answers a point it has no data for with HTTP 200 and plain text** ("Call failed"), seen for a point in London; the lookup reports it as that source failing. The points endpoint answers 301 for more than four decimals, so the request is made at four.

## Not done, and assumed

Each is also in the lane's hand-back. docs/open-questions.md was not this lane's to edit, so these are to be carried there.

- TAFs from issuers other than NWS (a military field's, by the USAF) are not looked for: aviationweather.gov, the plan's step 6 route, was not among this lane's hosts. KDMA and KLUF near Eloy and KOFF near LSPC are listed as reporting stations with no TAF shown.
- Not built from the plan's steps: `dz.derived.json` and its `{ value, from }` form, reading `dz.config.json`, overrides, the 30-day reporting interval for `reportIntervalMin`, the time-zone cross-check, `DZ_ON_RADAR_IMAGE`, the imagery tile check, `setup:check`, the workflow that opens a pull request, the NBM bulletins' coverage, and a default choice of station or TAF chain (this lane reports and does not choose).
- A reporting station is one IEM carries in an ASOS network or the NWS list labels ASOS, AWOS or MTR. The NWS list's other stations are listed apart and are not asked for reports.
- A station counts as reporting when IEM's newest report from it is under 24 hours old (the plan's step 3). One IEM does not carry is not known to be quiet and stays listed.
- The states asked of IEM are the point's own and those of NWS-list stations within 150 mi. A state in reach with no station in the NWS list is missed unless given with `--states`.
- A station only IEM lists is named K plus IEM's three-character id; its reports' own first word is checked against that and printed when it differs. Alaska and Hawaii, where the id rule differs, were not run.
- The cadence of a station IEM does not carry comes from the NWS API's observation list, which is tested on a saved answer and on stand-ins, and was never needed by either live run.
- USGS's terms of use were not read. The elevation's datum (NAVD88, as the service is documented, from memory) is not printed.
- The counts and distances are arguments of the pure functions and not options of the command.
