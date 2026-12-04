# The walk: every place the app holds something of LSPC's (2026-12-02)

**Read this first (added 2026-12-02; nothing below was changed).** This walk read the code at `e7b184c`, before the config existed and before any value moved. Since then: `src/config/dz/sdaz.json` exists, so "No SDAZ config exists in this worktree" and "Lane A's types were not read" are history, and its nearby list has two stations where an "Under SDAZ" cell predicts more; the place, the stations and the links have moved behind the config, and `docs/dz-values-move-2026-12-02.md`, "Where the walk was wrong once the code ran", lists seven things this file got wrong; the survey's first point was 0.44 mi from the reference point, not "about 0.3 mi", so KP08 is 12.7 mi NE of it, which a card rounds to the "13 mi" the cells below give; and a landing area's `restriction` is now `rules`, carried by all three of Skydive Arizona's areas.

Lane B of `docs/dz-build-brief-2026-12-02.md`: a read-only walk of every card and page against the seven scope rows of `docs/task-contract-dz-config.md`. Read at commit `e7b184c` on branch `claude/dz-walk`; every file and line below is that commit's. Written by an agent (Claude Code); nothing in the code was changed and nothing was fetched from any host.

## How this was made, and what it does not claim

- **Searched, then read.** The searches under "Counts and the commands that made them", then every file under `src/config/` in full or by every hit, then each component, hook, API module and domain module a search named. The research modules (the parity, wind-error and ceiling code) were read by their hits only.
- **"Under SDAZ" is read from the code, not run.** No SDAZ config exists in this worktree (lane A is writing it), so each "prints" is what the line would give with the values in `docs/sdaz-source-survey-2026-11-30.md`, `docs/sdaz-handoff-2026-12-01.md` and the brief's provisional choices: reporting station KP08 (Coolidge) with KCGZ second, reference point 32.80482, -111.57939 at 1,508 ft, landing areas North, South and Tunnel (restricted), highest exit 13,000 ft AGL with the usual and hop-and-pop altitudes unset, no wind limits, aircraft a list with no airspeed, no GPS point, no relay, no page counter, no research pages, `America/Phoenix`. KP08's own coordinates are in none of the docs read, so its distance is given as the survey's 12.9 mi NE, which was measured from a point about 0.3 mi west of the reference point and was not worked again.
- **"Blank" means sparse.** A config with only what its types require and every optional part absent. Lane A's types were not read (another lane's files), so "blank" follows the plan's table "What a blank config shows" (`docs/dz-template-plan.md`); where that table has no row the cell says **plan silent** and gives what the code does today. A config with no place at all is the plan's "not set up yet" page, outside the contract's scope.
- **Names.** The winds tool at markschulze.net is called "the markschulze.net tool" here; identifiers and screen labels that carry its author's name (`interpolateAsSchulze`, "As Schulze") are quoted as they are in the code. The deployed address is referred to by its constant, `SITE_URL`, and the account name in it appears only inside the search command that has to find it.
- **Quotations.** Several source strings hold an em dash; it is written here as `\u2014`.

## Summary

- The plan's count, taken again: **424 site-specific lines in 113 files**, 223 of them whole-line comments (423 in 114 on 2026-11-30). Under `src/` alone: 262 lines in 76 files, 168 of them comments.
- The acceptance search over `src/` (LSPC, KPMV, Brown's, NE69, Weeping Water, Offutt, a Nebraska coordinate, the deployed address): **316 lines in 79 files**. Every one is in the index at the foot of this file, with 46 further files that read the config or hold something of LSPC's without one of those words.
- The values are concentrated: `src/config/site.ts` (31 of the 316 lines), `src/config/thresholds.ts` (21) and the fixtures. **319 lines in 77 other files read `site.ts`'s exports** (157 in 43 files under `src/`, 39 in scripts, 123 in tests), so a move that keeps those exports' shape touches one file.
- What is not a value: 20 pieces of wording that assume LSPC's situation (listed under "Wording that is LSPC's"), three reads that throw on an empty list (`App.tsx:186`, `WingLoadingPanel.tsx:55-58`, `tafStations[0]` in three files), three required fields with no blank (`gpsPin`, `reportIntervalMin`, `icao`), and eleven values held in two places, two of which disagree.
- Not everything is in `src/`: the page's title, the build's base path, the Content-Security-Policy, the relay's stations and origins, three workflows, a Python script and everything under `public/` are outside the reach of a TypeScript import.

## Row 1: the place

Name, short name, town, field identifier, time zone; the reference point and its elevation; the landing areas as named pins; the GPS point a jump run is flown on.

| Where | What it is | Under SDAZ | Under a blank config | What makes the move hard |
|---|---|---|---|---|
| `src/config/site.ts:71-83` | `SITE.dz`: name "Lincoln Sport Parachute Club (Brown's Airport)", `icao: 'NE69'`, 40.8703, -96.1085, 1,182 ft | "Skydive Arizona", no identifier (Eloy Municipal's is unread, handoff item 8), 32.80482, -111.57939, 1,508 ft | Plan: with no identifier, the name alone and "this drop zone". No name or point: plan silent (the "not set up yet" page) | The field is called `icao` and holds an FAA identifier (`site.ts:19`). It is a required string; three places print it bare and a fourth types it (below). One point is both the reference point and the landing area |
| `src/config/site.ts:91` and `:27` | `SITE.gpsPin`, required, 40.8675, -96.11: the markschulze.net tool's point for the club, the maintainer's belief of 2026-11-24, unconfirmed | Absent | Plan: no cross; the line goes through the one point the page has and the key says "This page holds no GPS point for a jump run" | No blank exists: the type requires it and `JumpRunMap.tsx:61,111` reads it unguarded |
| `src/config/site.ts:126` | `timeZone: 'America/Chicago'` | `America/Phoenix` | Plan silent on a config with none; the setup plan takes it from the NWS point | Read in 14 places through `SITE.timeZone` (`src/components/format.ts:10,35,37,47,55,67`, `src/domain/advisories.ts:371`, `CeilingSkyPanel.tsx:69,161`, `DailyForecastPanel.tsx:361,372`, `src/api/openMeteo.ts:78`, `src/hooks/useWeatherData.ts:362`, `src/api/fixtures/openMeteoDaily.ts:8`). The code is zone-agnostic by reading; six comments reason in Central time (`skyDays.ts:16,169`, `advisories.ts:320`, `sun.ts:13`, `ForecastHourNav.tsx:25`, `src/domain/liveSite.ts:89`). Not run under a zone with no daylight saving |
| `src/App.tsx:388` | Header's second line: `{SITE.dz.name} ({SITE.dz.icao}) · Weeping Water, NE · obs from {SITE.metarStation.id}`. The town is typed | "Skydive Arizona · Eloy, AZ · obs from KP08" | Plan: the name alone where there is no identifier; town: plan silent | The parentheses print around nothing when the identifier is absent. The town is nowhere in `SITE` |
| `index.html:11,14` | `<title>LSPC Weather \u2014 Skydiving conditions for NE69</title>`; the description names the club, Brown's Airport, NE69 and Weeping Water | SDAZ's title and description | Plan silent | Static HTML, not a module: needs a build step (`transformIndexHtml`, as the CSP already uses) to read the config |
| `package.json:2,6` | Package name and description | Unchanged (the repository's name) | Unchanged | Not the page's; leave it and say so |
| `src/components/TafPanel.tsx:127-128` | "Regional guidance, not field-specific to NE69." typed | "this drop zone" | Plan: "this drop zone" | Typed twice over: `SITE.dz.icao` exists and is not used here |
| `src/components/SectionalPanel.tsx:38,59` | Subtitle `FAA VFR sectional · ${dz.icao}`; the frame's label names `dz.name` | "FAA VFR sectional" with no identifier | Plan silent on this subtitle | A trailing "·" when the identifier is absent |
| `src/config/sources.ts:294` | Chart Supplement note: "Plattsmouth (KPMV), the nearest public airport; NE69 is private-use and has no entry." | Eloy is a public airport: the link should open the field's own entry, and "private-use" is false there | Plan: the note "takes the DZ's airport ident when it has one"; with none, plan silent | The sentence asserts three facts about LSPC (nearest public airport, private use, no entry). The link's `ident` is the reporting station's id (`sources.ts:293`), which at SDAZ is another town's airport |
| `src/config/sources.ts:29,57,79,93,258,283,288` | Links built from `SITE.dz.lat/lon`: traffic maps, NWS forecast, the markschulze.net tool, SkyVector, GFA, SIGMET | Open on the reference point | Need a point | None: derived already |
| `src/hooks/useWeatherData.ts:141,192,243,362,378`; `SunPanel.tsx:34`; `common/HourlyChart.tsx:135`; `CeilingSkyPanel.tsx:68`; `NearbyMetarsPanel.tsx:53` | Fetches, sun times and night shading at the DZ's point | Read at the reference point | Need a point | None: derived. The NWS grid is looked up from the point at run time (`src/api/nws.ts:49`), cached under a key that holds the coordinates (`nws.ts:30`), so nothing of OAX is stored |
| `src/config/thresholds.ts:822`, `:826` | `EXIT_ROW_FROM_FT_AGL`: 10,000 less the elevation, printed in the visibility rule ("from this DZ an exit at or above 8,818 ft AGL is in the 5 SM row") | "8,492 ft AGL" | Plan: both rows, worded from elevation alone | Derived; a module-level constant, computed when the file loads |
| `src/domain/advisories.ts:274` | Overcast flag: "(the field is at 1,182 ft MSL)" from `SITE.dz.elevationFt` | "1,508 ft MSL" | Needs an elevation | `src/domain/` imports `src/config/site` here (and in four more domain files, see "Domain modules that import the config") |
| `src/components/WindsAloftPanel.tsx:306-311`; `WindsMethodPage.tsx:75-80` | The field's elevation beside the model's ground; the method page adds "His own list's pin for the club is in the field south-west of the runway" | Elevation from the config; the sentence about his list's pin is LSPC's only | Plan silent on the method page | The sentence is a fact about one DZ on a page meant to be generic |
| `src/config/citationsChecklist.ts:294`, `:373-374` | Typed figures in the asks: "Brown's Airport is at 1,182 ft MSL", "at this field 54 ft at 30.50, 105 ft at 31.00", "the drop zone's 1,182 ft, not KPMV's own 1,204 ft", "a field 12 miles from the station" | Each has to be worked from SDAZ's values | Plan: "The figures derived" | Five figures typed where the config holds or implies them. "12 miles" disagrees with the 11 mi the cards print (see "Values held in two places") |
| `src/components/JumpRunMap.tsx:28,56,61,111,189,193-194,218-221`; `src/config/sources.ts:211-220` | The image is centred on `SITE.gpsPin` with one ring on `SITE.dz`; `IMAGE_SCALE` 1.15 and `OFFSET_FIT_PX` are sized to "the offsets the club flies"; `DZ_IMAGERY_TILES.maxZoom` is 15 because at 16 LSPC's landing area leaves the frame | Centre on the reference point, which is the middle of three areas and not itself a landing area or a GPS point; three named rings; the Tunnel area needs the DZ's restriction beside it, in view | Plan: no cross, the line through the one point, the offset box labelled from that point | The card draws exactly two marks with fixed meanings. Several named pins, one of them restricted, is new drawing and new caption wording, and a caveat that may not go in a fold. The zoom limit is a fact about LSPC's two points written as a constant |
| `src/config/site.ts:198-203`; `RadarPanel.tsx:54-87` | `DZ_ON_RADAR_IMAGE`, worked from the DZ and radar coordinates and a georeferencing measured on KOAX, KUEX and KDMX (`site.ts:165-172`) | Worked the same way for KIWA | Null hides the ring and its two notes | Derived. Assumed, not checked: the three measured radars lie between 40.3 and 41.7 N, so nothing shows the same figures hold at 33 N; measuring one KIWA image against county lines would settle it |

## Row 2: the stations

The reporting station, the nearby ones, the TAF chain, the radar site.

| Where | What it is | Under SDAZ | Under a blank config | What makes the move hard |
|---|---|---|---|---|
| `src/config/site.ts:92-108` | `SITE.metarStation`: KPMV, IEM id `PMV`, network `NE_ASOS`, name, 40.9502, -95.9179, 1,204 ft, `reportIntervalMin: 20` (measured from this repository's archive) | KP08, `P08`, `AZ_ASOS`. The interval: the handoff read 144 reports in two days at :00, :20 and :40, which is 20 minutes over two days and not the 30-day measurement the plan asks for | Plan: with no measured interval, no "overdue" line, and Data health says "How often this station usually reports is not known here, so this page cannot say when a report is overdue" | `reportIntervalMin` is a required number, read unguarded in `SurfaceWindPanel.tsx:74`, `AdvisoryPanel.tsx:88`, `FlagBar.tsx:41`, `DataFreshness.tsx:78`. KP08 is in IEM's list and not the NWS gridpoint's, and the NWS feed served it once with no decoded wind (survey), so the second feed is weak there |
| `src/config/site.ts:240-243` | `METAR_STATION_OFFSET`: 11.4 mi at 061, printed as "11 mi ENE" | About 13 mi NE | Plan: "on the field" where the station is on the field | Derived. A module constant |
| `src/components/SurfaceWindPanel.tsx:168-173` | First line: "**Observed** at KPMV (11 mi ENE of the DZ), [time], [age]: the latest report, not a forecast." | "Observed at KP08 (13 mi NE of the DZ), ..." | Plan: "on the field" for a station on it | A test pins the line (`tests/reportAge.test.ts:79`) |
| `src/components/SurfaceWindPanel.tsx:178-181` | "A report is the wind at KPMV when it was taken. It cannot show a wind that is changing now, or the wind at the DZ." | Same with KP08 | Plan: without "or the wind at the DZ" for a station on the field | An off-field clause typed into the sentence. `tests/reportAge.test.ts:93` pins it |
| `src/components/WindsAloftPanel.tsx:227-233` | "Observed at KPMV (11 mi ENE of the DZ), ...: a report, not a row of the forecast above." | KP08, 13 mi NE | As above | Same off-field assumption; `tests/windsObserved.test.ts:32` |
| `src/components/DashboardDisclaimer.tsx:13-15` | "Observations are from KPMV, about 11 mi ENE of the drop zone, not from the field" (full note and short line) | KP08, 13 mi NE | Plan: without "not from the field" on the field | In the fingerprinted words (row 6) |
| `src/components/MetarPanel.tsx:37,53-60` | Subtitle and the station's name with its distance, only when the report's station is the configured one | KP08, "Coolidge ..." | Needs a station | None: derived |
| `src/domain/advisories.ts:270-271,414` | "Overcast (OVC) layer reported at 3,500 ft above KPMV"; "the Surface wind flag fires if KPMV reports it" | KP08 | Needs a station | Derived; `tests/advisories.test.ts:884,897`, `tests/forecastAdvisories.test.ts:70` pin the words with KPMV |
| `src/components/DataFreshness.tsx:15` | Row label "METAR (KPMV)" | "METAR (KP08)" | Needs a station | None |
| `src/config/site.ts:109-119` | `SITE.tafStations`: KOFF, KOMA, KLNK, in preference order, each with its NWS product location | KIWA, KPHX, KSDL (the nearest three; KTUS and KDVT are the next two) | A DZ with no TAF in reach: an empty chain. Plan (setup step 6): "an empty chain, printed, not a failure" | `tafStations[0]` is read unguarded at `src/config/sources.ts:167`, `TafPanel.tsx:89`, `src/domain/sourceProvenance.ts:104`: an empty list throws at load |
| `src/components/TafPanel.tsx:123,127-128` | Subtitle "KOFF · ~20 mi NNE of DZ"; "Terminal Aerodrome Forecast for Offutt AFB (KOFF); KPMV issues none." | "KIWA · ~35 mi N of DZ"; "KP08 issues none" would have to be a fact the config carries (true by the survey's table) | Plan row "Strings and metadata" names the line; no blank wording given | "KPMV issues none" is typed, not `SITE.metarStation.id`, and it is a claim about the station that no value in `SITE` records |
| `src/components/TafPanel.tsx:149-163` | When the card shows a farther station: with the relay, "Offutt AFB (KOFF) is nearer, but aviationweather.gov had no TAF for it when this was fetched."; without, "... is nearer, but its TAF is issued by the USAF and the NWS feed this page reads does not carry it." | With no relay the second sentence prints whenever KIWA has no product, and is false there: KIWA's TAF is the NWS's | Same | The wording assumes the nearest TAF station is military. `tests/tafPanel.test.ts` has twelve assertions that name Offutt or KOFF |
| `src/domain/sourceProvenance.ts:74-84,103-116` | Data health's TAF chip: "KOMA · KOFF not in the NWS feed" and the relay's cases, keyed on `RELAY_STATION` imported from `relay/src/station` | "KPHX · KIWA not in the NWS feed", true only as a moment's gap | Same | The reasons were written for Offutt's weekend gaps; `tests/sourceProvenance.test.ts` pins them (eleven assertions naming KOFF or Offutt) |
| `src/components/ErrorBoundary.tsx:45` | The crash screen links `https://aviationweather.gov/data/taf/?id=KOFF`, typed | Should be the config's first TAF station, or the site's front page with none | Plan names it as missed before; no blank wording | Typed, and on the one screen that renders when the app has thrown, so it must not itself read anything that can throw |
| `src/config/sources.ts:155-158,167` | The TAF link over the whole chain; `awcTafPrimary` | KIWA, KPHX, KSDL | Empty chain: throws at `:167` | See `tafStations[0]` above |
| `src/config/site.ts:120-125`; `RadarPanel.tsx:13-21`; `src/config/sources.ts:184-187` | `SITE.radarSite`: KOAX, "NWS Omaha / Valley", 41.3203, -96.3667. The card prints "KOAX · ~34 mi NNW" and loads `ridge/standard/KOAX_loop.gif` | KIWA, about 34 mi N | Needs a radar site | None: derived. The georeferencing caveat is in row 1 |
| `src/config/site.ts:137-145` | `NEARBY_METAR_STATIONS` (six, with names) and `NEARBY_METAR_NETWORK = 'NE_ASOS'` | KP08, KCGZ, KA39, KMZJ, KCHD and KIWA, all in `AZ_ASOS` | An empty list: plan silent; the card would draw an empty table | One IEM network only: a DZ near a state line needs two (plan, setup step 5) |
| `src/config/sources.ts:143-146` | "IEM observations · Nebraska ASOS" and a URL with `network=NE_ASOS`, both typed | Arizona's | Plan: "Built from the config's station ids and state" | The network is typed here and in `site.ts:145` |
| `src/config/sources.ts:149-152`; `CeilingSkyPanel.tsx:89,235-241` | usairnet: label "usairnet · KPMV" typed, URL with `state=NE` typed and the station from `SITE`; the card's Data line and a folded sentence, "Same NWS forecast as the usairnet KPMV page" | `state=AZ`, KP08. Not checked: whether usairnet has a page for KP08 | Plan: built from the config's ids and state | The station is typed in the label and read from the config in the URL beside it. The state is nowhere in `SITE` |
| `src/config/sources.ts:264,273-279` | "NOTAMs for KPMV and the airports around the drop zone." typed; nearby METARs and PIREPs from the config | KP08 | Plan silent on the NOTAM note | One typed station id among derived ones |
| `src/components/NearbyMetarsPanel.tsx:51-53,60,122` | Reads the network, lists the stations nearest first; "Reports come in every 20 to 60 minutes" | Arizona's stations | See above | The 20 to 60 is a sentence about Nebraska's stations; not measured elsewhere |
| `src/components/CeilingSkyPanel.tsx:189,213-215` | "the NWS National Blend of Models' bulletins for KPMV" (the station is read from the bulletin itself); "compared with KPMV, April to October 2026 ... KPMV is about 11 mi away" | No relay, so no NBM rows; no comparison (row 7) | Plan: no figure from another station, and no fold with nothing in it | Row 7 |
| `src/hooks/useWeatherData.ts:38-43,141-143,269,283` | The observation is polled every 2 minutes because "KPMV reports every 20"; fetches by `SITE.metarStation` and `SITE.tafStations` | Same code | Same | The 2-minute poll is a constant argued from KPMV's cadence in a comment |
| `src/api/fixtures/*.ts` | The fixture build's data: KPMV's METAR three ways (`iemCurrent.ts:12-14`, `metar.ts:8-11`, `observation.ts:8-11`), Offutt's TAF (`taf.ts:8-11`), KPMV's NBM blocks (`nbm.ts:5,32`), six Nebraska stations with positions (`iemNebraska.ts`), a model ground of 360 m (`openMeteo.ts:8`) | See "Fixtures and tests": an SDAZ fixture build would print KPMV's raw report under KP08's name | Same | The station id on a report comes from the config, not the fixture (`src/domain/iem.ts:60,89`; `src/api/nws.ts:225`) |

## Row 3: how it jumps

Exit altitudes (highest, usual, where the winds table folds); the aircraft as a list, each with a jump-run airspeed only where the DZ has given one.

| Where | What it is | Under SDAZ | Under a blank config | What makes the move hard |
|---|---|---|---|---|
| `src/config/site.ts:211-215` | `WINDS_ALOFT_LEVELS_AGL`: surface, 500 ft, then each 1,000 ft to 13,000 ("covers C-182 exit altitudes") | Plan: the top is the next 1,000 ft above the highest exit, so 14,000 | Plan: table unfolded; its top with no exit altitude: plan silent | A module constant read by `useWeatherData.ts:243`, `WindsAloftPanel.tsx:112`, `src/domain/modelCompare.ts:58` and `scripts/schulzeCompare.live.ts:119,124` |
| `src/components/WindsAloftPanel.tsx:18-24,265-269` | Collapsed rows `{0, 500, 1000, 3000, 5000, 7000, 10000}`; "Showing key altitudes to 10,000 ft (LSPC's usual max)", printed when the collapsed top `=== 10000` | The usual exit is unset: no fold, or a fold with no parenthesis | Plan: "table unfolded" | The club's name is tied to a literal 10000, not to a value |
| `src/components/DriftPanel.tsx:20-25,68` | `EXIT_OPTIONS = range(3000, 13000, 500)`; the exit box opens on 10,000 | Options to 13,000 or 13,500; the box empty until chosen, since the usual exit is unset | Plan: "Exit box empty until chosen (as body weight is on Wing loading)" | `useState(10000)` is a number today; an empty box is a new state through `estimateDrift` and `ExitSeparation` |
| `src/config/thresholds.ts:982-996` | `JUMP_RUN_AIRSPEED_KT = { low: 75, high: 80 }` and `JUMP_RUN_AIRSPEED_FACT`: "LSPC's Cessna 182s typically fly jump run at about 75 to 80 kt indicated (the maintainer, 2026-11-24; ...), so the airspeed box opens on 75 kt." | No airspeed for any of its aircraft (none is published for the Twin Otter or Skyvan): no fact | Plan: box empty, the "from the pilot" placeholder, no fact sentence, A7's airspeed ask absent | One figure for one type; the config's shape is a list of aircraft. Which aircraft's figure the box opens on, when several have one, is not in the plan |
| `src/components/ExitSeparation.tsx:60-62,100-107,150-154,181` | The box opens on `JUMP_RUN_AIRSPEED_KT.low`; `initialIndicatedKt: null` already leaves it empty with a prompt; the note prints the fact sentence unconditionally | Empty box, prompt, no fact sentence | As SDAZ | The empty path exists and is tested through the prop; the fact sentence at `:181` is not optional. `tests/exitSeparation.test.ts:139-146` pins 75 kt and the sentence |
| `src/components/ExitSeparation.tsx:93,170-183`; `JumpRunMap.tsx:31-40` | The reader chooses the bearing; the offset is called in tenths of a nautical mile from the GPS point | SDAZ posts the jump run's direction and ground speed on its Daily Conditions board and says "Exit on the green (do not self-spot for location)" (handoff): the card would have to say the board and the GPS come first (handoff, deferred item 9) | Plan: the offset box labelled from the one point the page has | The card's whole frame is how LSPC calls a run. Neither the contract nor the plan has a field for "the DZ posts its jump run" |
| `src/components/DensityAltitudePanel.tsx:28` | Subtitle "C-182 climb performance", typed | Plan: "a type only from config, else 'Jump plane'". With a list of four types: plan silent | "Jump plane" | A list has no single type to print |
| `src/config/thresholds.ts:765-826,877-909` | `VISIBILITY_ROW = 'both'` and `VISIBILITY_ROWS`, whose asks are worded around a full-altitude exit and a hop-and-pop | Highest exit 13,000 ft AGL is 14,508 ft MSL, in the 5 SM row; the lowest is unset, so by the plan's rule the setting stays `both`, worded from elevation alone | Plan: both rows, worded from elevation alone | A constant today; the plan derives it from the exit altitudes. The stored answer keys (`A8`, `A8@5sm`, `A8@both`) must not move |
| `src/domain/normalize.ts:599-624` | The pressure levels requested: thirteen to 500 hPa plus seven between, chosen so the 13,000 ft row is bracketed "here" | 13,000 ft AGL at 1,508 ft is 14,508 ft MSL and a 14,000 ft top row 15,508 ft MSL, both under the list's top level, 500 hPa, which stands near 18,300 ft on a standard day (the plan's figure) | Plan ("Risks"): the list must be a function of elevation for a high field | Not needed for SDAZ by this arithmetic; needed before a field near 5,000 ft |
| `src/config/citationsChecklist.ts:230-231,294` | A7: "Is that how separation is counted at LSPC, and is anything the club teaches ..."; the airspeed ask built from the fact; A8's "a 10,000 ft AGL exit" | A7 worded for the DZ the config names, its airspeed ask absent | Plan: as SDAZ | Typed club name in an ask |

## Row 4: its own limits and facts

Posted wind-limit tiers with their citation; the dated DZ facts the cards print.

| Where | What it is | Under SDAZ | Under a blank config | What makes the move hard |
|---|---|---|---|---|
| `src/config/thresholds.ts:1098-1115` | `WaiverTierId`, a union of four literal ids, and `WAIVER_TIERS`: 0-5 jumps 15/16 mph, 6-10 16/18, 10-20 18/19, 21+ 18/20 | None | Plan: no waiver button, none of the sentences below, and one line: "This page holds no wind policy from this drop zone; ask whether it posts one" | The ids are a type, so a config's tiers cannot be typed without widening it. The ids are also stored in readers' browsers (`lspc:windProfile`, `lspc:lastStudentProfile`, `lspc:lastWaiverTier`), and `WIND_PROFILE_IDS` (`:1212`) validates what is read back against them, so an id that changes resets a reader to the BSR profile |
| `src/App.tsx:183-187` | `WAIVER_TIERS[0].id` as the default tier | Throws on an empty list, at first render, into the crash screen | Same | The plan's "an empty tier list throws today", confirmed by reading |
| `src/config/thresholds.ts:516-526` | `CITATIONS.lspcWaiver`: "LSPC Waivered Wind Limits", linking `docs/lspc-waivered-wind-limits.md` in the repository, "Transcribed from a photo of the LSPC posted policy sign ..." | Absent | Absent | `CITATIONS` is one object checked by `satisfies`; `src/config/readingLog.ts:345-352` holds its entry and a test holds every citation to exactly one entry (`tests/readingLog.test.ts`), so the citation and its log entry leave together or the test fails |
| `src/config/thresholds.ts:1117-1151` | `waiverThresholds`: "LSPC waivered limit (students, 0–5 jumps): max wind 15 mph, gusts under 16 mph. Club policy: an excursion above the BSR wind limits is to be approved on site by at least a USPA instructor, with the S&TA consulted if available. ..." | Absent | Absent | The club's rule is typed into the sentence; the plan's tier schema is wider (whom a tier binds, an optional gust ceiling, the policy's own gust wording) |
| `src/config/thresholds.ts:1192-1209` | `profileLabel`: "Student · LSPC waiver · 21+ jumps"; `profileShortLabel`: "Student · LSPC waiver 21+" | "Student · USPA BSR", "Licensed" only | Same | "LSPC" stays on purpose (`:1202-1205`): a bare "waiver" reads as a SIM 2-2 waiver. The short name has to come from the config, not be dropped |
| `src/components/ProfileSelector.tsx:64-77` | The "LSPC waiver" button under Student, always drawn, and the tier buttons | No button | Plan: no waiver button | Drawn with no test of whether tiers exist; `lastTier` is undefined with none |
| `src/domain/advisories.ts:150-185` | Gust limit flag: value "gusting 20 kt, waiver ceiling 17.4 kt"; guidance "Gusts are at or above the LSPC waiver gust ceiling for this experience tier (gusts measured over the last 30 min)." and the edited form | Never fires (no ceiling) | Plan: "The DZ's policy wording, or absent" | "LSPC" and "measured over the last 30 min" are typed in three strings (`:175-180`, `:463`, `:467`). The flag fires for any profile with a `gustCautionKt`, a reader's own included, where the wording differs already |
| `src/domain/advisories.ts:450-475` | Forecast gusts flag: "the LSPC waiver gust ceiling for this experience tier, which the waiver sets on gusts measured over the last 30 min" | Never fires | As above | Same three strings; `tests/forecastAdvisories.test.ts:69,134,143` |
| `src/components/SettingsPanel.tsx:63-68` | On a student profile: "A student's wind limits are the BSR's, or the LSPC waiver's posted tier, which the selector at the top of the page already picks." | "... are the BSR's." | Plan names Settings among the sentences that go | A clause typed into a sentence |
| `src/components/AdvisoryPanel.tsx:146-151` | On the Pilots list: "The ground-wind limits for students and the club waiver are on the Jumpers tab" | "... for students are on the Jumpers tab" | Plan names the Pilots note | As above; `tests/views.test.ts:154-167` renders the note and pins its first sentence, not this clause |
| `src/components/SurfaceWindPanel.tsx:237-242`; `common/WaiverSignLink.tsx:5,17-22`; `public/lspc-waiver-sign.jpg` | Beside a tier's source: "(photo of the posted sign (undated))", linking the photo under the site's base | Absent; the photo must not ship | Absent | The test is identity with `CITATIONS.lspcWaiver`. The photo is in `public/`, which the build copies whole |
| `src/components/SurfaceWindPanel.tsx:286-288`; `AdvisoryPanel.tsx:166-171`; `FlagBar.tsx:69-73`; `thresholds.ts:1076-1078` | Licensed: "No published limit for this profile ..."; "No USPA ground-wind limit for licensed jumpers ..." | True of USPA; SDAZ publishes none that was found | Plan: "USPA publishes none. This page holds none from this drop zone", unless the config records "none posted" with source and date | The present wording reads as an all-clear on an instance whose DZ posts a limit it did not enter. For SDAZ the config could record "none found in its eight PDFs and pages, read 2026-12-01", which is the survey's finding, not the DZ's statement |
| `src/config/thresholds.ts:1002-1007,1047-1053` | `STUDENT_ROUND_RESERVE_FACT`: "No student rig at LSPC carries a round reserve (the maintainer, 2026-10-26; confirmation asked on the citations page), so it binds no student here." | Not known at SDAZ: the sentence drops | Plan: "Cards safe: the sentence drops and 'neither checks the lower one' stays" | `dzFact` (`:789-800`) types "confirmation asked on the citations page" and the fact's `source` is "the maintainer"; A1 (`citationsChecklist.ts:111`) builds an ask from it and has no form for an unknown fact (plan) |
| `src/config/thresholds.ts:808-813,895-896,959-962` | `HOP_AND_POP_FACT`: "Hop-and-pop exits at LSPC are well below 10,000 ft MSL (the maintainer, 2026-10-31; ...), so a hop-and-pop is in the 3 SM row throughout." | SDAZ's hop-and-pop altitude is unset: no fact | Plan: both rows, worded from elevation alone; the fact "becomes a sentence derived from the lowest exit" | The `both` row's two asks interpolate the fact (`:895-896`); `CeilingSkyPanel.tsx:144` prints it through `visibilityFigure` |
| `src/config/thresholds.ts:991-996` | `JUMP_RUN_AIRSPEED_FACT` | Row 3 | Row 3 | Row 3 |
| `src/components/DashboardDisclaimer.tsx:60-63` | In the closed section: "the club wind tiers are transcribed from an undated photo of the posted sign" | Absent | Plan names the disclaimer among the sentences that go | A clause in a sentence, with two typed reading dates (2026-09-22 and 09-23) that the reading log has moved past for the CFRs (plan) |
| `src/components/CitationsPage.tsx:141-146,255-260` | Preamble: "The club's posted wind-limit tiers are a transcription of an undated photo of the sign."; and the four tiers typed out: "0–5 jumps: 15 mph wind / 16 mph gust · 6–10: 16/18 · 10–20: 18/19 · 21+: 18/20" | Both absent | Both absent | The tiers are typed a second time here, not read from `WAIVER_TIERS` |
| `src/config/citationsChecklist.ts:173-193` | A5, "The BSR-excursion rule behind the club waiver", with two asks | Absent | Plan: "A5 and A12 present only with their config" | Reviewers' stored answers are keyed by entry id; an entry that comes and goes must not shift the others |
| No place in the code | SDAZ's hazards as a standing note (the brief's provisional choice), its landing-area rules, its Daily Conditions board | A new note, quoted, dated and linked | Nothing | The contract's row 4 says "the dated DZ facts the cards print", and today's three facts each sit inside one sentence on one card. A free-standing note has no card. By the fold rule it could not go in a fold, and the plan rules out a free-text config slot that renders inside one |

## Row 5: its links

| Where | What it is | Under SDAZ | Under a blank config | What makes the move hard |
|---|---|---|---|---|
| `src/config/dzLinks.ts:38-49` | `DZ_LINKS`: six links (the club's site, two app-store pages for its manifest app, its storefront, two social pages), each `{ label, url, about? }` | The ten the maintainer gave on 2026-11-30 (survey), less any she has not confirmed (handoff, deferred items 6 and 7) | Empty | Nothing: already a list |
| `src/components/DzLinks.tsx:11-12` | Draws the list; returns nothing when it is empty | Its card | No card | Nothing. `tests/trialLayout.test.ts:280` already renders the empty case |
| `src/components/AboutPage.tsx:51`; `MoreMenu.tsx:40` | Where the card is drawn | Same | Same | Nothing |

The header comment of `dzLinks.ts` (`:5-28`) is LSPC's history and moves to a `note` or stays in the docs. The `about` strings ("the club's website") are data.

## Row 6: its words

The page title and header, "LSPC" where an advisory or a note says it, who the disclaimer names, the page's address, and the credit line on `#about`.

| Where | What it is | Under SDAZ | Under a blank config | What makes the move hard |
|---|---|---|---|---|
| `src/App.tsx:386` | `<h1>LSPC Weather</h1>` | The config's title | Plan silent | Typed |
| `index.html:11,14` | Title and description (row 1) | The config's | Plan silent | Build time |
| `src/components/DashboardDisclaimer.tsx:45` | "In development: not endorsed or approved by USPA, LSPC, or any instructor or S&TA." | The config's short name; plan ("Risks") notes this is wrong where the DZ itself publishes the page. SDAZ's page is unofficial, so the sentence holds with "Skydive Arizona" | Plan: who publishes the instance, or "not stated here" | In the fingerprinted words |
| `src/components/DashboardDisclaimer.tsx:98` | Short line: "In development: not endorsed by USPA or LSPC." | As above | As above | As above |
| `src/domain/disclaimerSeen.ts:32`; `tests/disclaimer.test.ts:86-93` | `DISCLAIMER_WORDING = '2026-12-01'` and a SHA-256 of the in-view words, which include "LSPC" and "KPMV, about 11 mi ENE" | A different hash for the same date | Another | One date and one hash for one DZ's words. A tap is stored as the date alone (`disclaimerSeen.ts:40-42`) under `lspc:disclaimerSeen`, so it does not say whose words were tapped |
| `src/App.tsx:87-97`; `DashboardDisclaimer.tsx:8`; `src/api/citationAnswers.ts:11`; `src/api/openMeteoUsage.ts:21`; `src/api/sourceLog.ts:20` | Twelve browser-storage keys named `lspc:` (the plan counted eleven before the disclaimer's) | Its own prefix | Plan: two instances under one account's `github.io` would share them | LSPC's keys must not change or every reader's profile, units and tap are lost, and a page comparison does not show it. Two instances on one origin share storage: a tap on LSPC's banner would shorten SDAZ's, whose station and distance the reader has not seen, and a stored `waiver:21+` is rewritten to `student` by the other page (`App.tsx:100-103,172-174`) |
| `src/App.tsx:163-165,527` | `window.LSPC_DEBUG` | A neutral name | Same | Named in comments in `sourceLog.ts:35,44` and `useWeatherData.ts:175`; a console handle, no reader sees it |
| `src/config/site.ts:251` | `SITE_URL`, typed | SDAZ has no deployed address (a non-goal) | Plan: "The instance's own address, from where it is served" | Read by `src/config/share.ts:14`, `src/config/pageCount.ts:27`, `SharePage.tsx:26,48,60`, `scripts/liveSite.ts:47,326`. With no address the Share page has nothing true to draw: plan silent on that case |
| `src/config/share.ts:13-14`; `src/config/shareQrRows.ts`; `SharePage.tsx:44-71` | The QR code's rows, made beforehand by `scripts/shareQr.ts` for `SITE_URL` plus `?ref=qr`, committed, and held to the address by a test | No code until there is an address; never LSPC's | Plan: the instance's own address | A generated file per address. The plan: "a code for this site printed on another drop zone's page sends its jumpers to LSPC's limits" |
| `vite.config.ts:76` | `base: process.env.BASE_PATH ?? '/lspc-weather/'` | From the environment | Plan: from the workflow's Pages output, not the config | `deploy.yml` sets no `BASE_PATH`; `tests/favicon.test.ts:63` pins `/lspc-weather/` |
| `src/config/site.ts:255,259` | `REPO_URL` and `repoDoc` | This repository's successor | Plan: from `GITHUB_REPOSITORY` | `CitationsPage.tsx:113` sends a reviewer's answers there as an issue: left as shipped, an SDAZ reviewer's answers go to LSPC's repository. `repoDoc` links `docs/*.md` files that exist only here (`thresholds.ts:519`, `forecastGustNote.ts:30`, `CeilingSkyPanel.tsx:229`, `WindsMethodPage.tsx:20`, five in `WindErrorsPage.tsx`, `ParityContext.tsx`) |
| `src/components/AboutPage.tsx:66-74` | "Nearly all of this site was written by AI coding agents (Anthropic's Claude Code) at the maintainer's direction. She sets what it should do, decides what ships, and supplies the facts about the drop zone, which the cards date and attribute to her. ..." | True of SDAZ's page too, as her own unofficial page | Plan: the template's disclosure line and who publishes this instance, or "not stated here" | A paragraph about one person's role |
| Not in the code yet | The credit line of the contract's row 6 on `#about` ("built on lspc-weather by" its maintainer, the name a link to the repository), on every instance | Printed | Printed | The one addition in the scope. On LSPC's page it is a change to what the page shows, so "LSPC unchanged" has to except it by name |
| `src/components/AppFooter.tsx:31`; `common/NerdStats.tsx:24` | "Built for fun. Fly safe." and the fold's name, "Stats for nerds" | Plan, decision 19: undecided | Same | The project's own voice; not LSPC's facts |
| `src/components/sitePages.ts:42-73` | The list of pages: two entries name KPMV (`:50,64`), four are research pages or the talk | Citations, the winds method page, Share (with an address), the source | Same | Row 7 |
| `src/components/CitationsPage.tsx:141-146` | "knowing a rule is not knowing how this DZ applies it"; typed reading dates | Generic words; the dates read from the log | Plan: "the dates read from the log" | Two typed dates |
| `relay/src/relay.ts:50`; `relay/src/nbm.ts:53`; eight scripts | User-Agent strings naming the repository | The instance's | Plan: from the config | Row 7 and the last pass |

## Row 7: what only LSPC has

Each becomes something a config can leave out, and LSPC's config keeps.

| Where | What it is | Under SDAZ and under a blank config | What makes the move hard |
|---|---|---|---|
| `src/config/canopies.ts:21-64`; `WingLoadingPanel.tsx` (whole file); `src/domain/wingLoading.ts`; `thresholds.ts:491-515` (`pdNavigator`, `pdWingLoadingGuide`); `citationsChecklist.ts:253-274` (A12); `readingLog.ts:321-328,337-344` | The Wing loading card: one manufacturer's chart for one model, the four sizes "the club's student rigs carry", one rig weighed at 32 lb. Subtitle "student canopies (PD Navigator)" | Plan: card and A12 absent unless model, chart, sizes and weight are supplied; the Canopy tab then holds USPA's pointer alone, or goes (decision 7, undecided) | `WingLoadingPanel.tsx:55-58` indexes the size list and asserts the chart row exists: an empty list throws. The component, its types (`NavigatorSize`, `NavigatorSkill`) and its labels are one model's by name. `src/config/views.ts:43,72` fixes the tab's cards; `MoreMenu.tsx:26` types "exit weight and wing loading, and USPA's Canopy Risk Quotient"; `scripts/liveSite.ts:214,303` counts two cards; `tests/views.test.ts:47` pins the tab |
| `src/config/forecastGustNote.ts:26-68`; `SurfaceWindPanel.tsx:305-313` | Six months of NDFD gust against KPMV, as a sentence that names KPMV twice, the only content of the card's fold | Absent, and the fold not drawn (plan) | `NerdStats` is drawn unconditionally around it. `tests/surfaceWindRows.test.ts:214-224` holds the figures to `docs/nws-gust-archive.md` and the link to the repository's address |
| `src/config/cloudComparison.ts:19-27`; `CeilingSkyPanel.tsx:211-234` | Six months of cloud cover against KPMV, in the Ceiling & sky fold, shown whenever Open-Meteo's cloud figure is | Absent | Gated on `showOm`, not on having a comparison. `tests/ceilingSkyClouds.test.ts` works every figure from `data/parity/` |
| `src/config/tafRelay.ts:15-45`; `relay/src/` (five files) and `relay/wrangler.toml`; `src/api/nbm.ts`; `src/api/nws.ts:230-254`; `sourceProvenance.ts:74-84,103-116,163`; `DataFreshness.tsx:37`; `vite.config.ts:6,29` | The relay: Offutt's TAF and KPMV's two NBM bulletins | Null. The TAF chain reads the NWS feed; the three NBM rows of Ceiling & sky and two Data health rows go | See "The relay" below |
| `src/config/pageCount.ts:21,27`; `src/api/pageCount.ts`; `src/domain/pageCount.ts`; `App.tsx:154`; `vite.config.ts:28`; `SharePage.tsx:68-71` | The page counter | Null: nothing sent | See "The page counter" below |
| `App.tsx:109,122-126,136-146,298-299`; `sitePages.ts:44-70`; `ParityPage.tsx`, `ParityTimeline.tsx`, `ParityContext.tsx`, `WindErrorsPage.tsx`; `OpenMeteoCredit.tsx:35-63`; `public/parity/`, `public/wind-errors/`, `public/ceiling-errors/`, `public/talk/` | The research pages and the talk | Absent: no route, no list entry, no file in the build | See "The research pages" below |
| `src/components/WindsMethodPage.tsx:64-69,100-102` | On the winds method page: "Against KPMV's measured wind over 369 hours to 2026-11-04 the 10 m row was nearer in 249, his in 47, tied in 73", and a link to `#parity` | The page stays (it is the card's method); these two sentences go | A research figure and a research link inside a page that travels |

## The research pages, the relay, the counter, the Share code and the workflows: LSPC-only or generic

### The research pages

| What | Files | LSPC-only or generic | Why |
|---|---|---|---|
| `#parity` | `src/components/ParityPage.tsx` (1,123 lines), `ParityTimeline.tsx`, `ParityContext.tsx`; `src/domain/paritySummary.ts`, `paritySvg.ts`, `usairnet.ts`, `runSplit.ts`, `runAge.ts`, `modelCompare.ts`, `surfaceRows.ts`, `tafParity.ts`; `public/parity/summary.json`; route at `App.tsx:136-139,298` | **LSPC-only** as a page; the pure functions are generic | The summary file is this DZ's comparison logs; the prose is a dated history of this app's faults at KPMV (`ParityTimeline.tsx:34,89`, `ParityPage.tsx:83,918,949,994,998`). The route is unconditional: `#parity` renders on any build. The contract: a page prints a comparison only from that DZ's own run |
| `#wind-errors` | `src/components/WindErrorsPage.tsx`; `src/domain/windErrors.ts`, `keptForecasts.ts`, `ndfdGust.ts`, `surfaceWindSources.ts`, `liveVsArchive.ts`; `public/wind-errors/summary.json`; route at `App.tsx:143-146,299` | **LSPC-only** | Every section title is typed "against KPMV" (`windErrors.ts:58,221,228,297,384,432`); the heading is "How far the wind forecasts were from KPMV" (`WindErrorsPage.tsx:160`); five links go to docs in this repository |
| The ceiling-error page | `public/ceiling-errors/index.html`, `chart.js`, `note.js`, `ceiling-errors.json`; `src/domain/ceilingHeights.ts`, `chances.ts`, `ceilingRefresh.ts`, `cloudCoverSources.ts`, `stationPairs.ts` | **LSPC-only** | A static page with the place typed into its HTML: "Brown's Airport (NE69) · NWS ceiling forecast against KPMV's reports" (`index.html:148`), "← LSPC Weather" (`:146`), title (`:13`). No module builds it, so no import can reach it. One thing found in passing: `index.html:150` calls KPMV "the Blair AWOS", where `site.ts:96` names it Plattsmouth Municipal and nothing else in `src`, `scripts`, `tests`, `docs` or `public` says Blair (`git grep -i blair`, one hit); which is right was not checked outside the repository |
| The talk | `public/talk/index.html` (6.2 MB), `scripts/renderTalk.sh`, `docs/talks/` | **LSPC-only** | An account of how this project was built |
| `#winds-method` | `src/components/WindsMethodPage.tsx` | **Generic**, less three sentences | The card's method holds anywhere; the KPMV counts, the `#parity` link and the sentence about the club's pin in his list are LSPC's (rows 1 and 7) |
| `#citations` | `src/components/CitationsPage.tsx`, `src/config/citationsChecklist.ts`, `readingLog.ts` | **Generic**, less the entries and figures in rows 1, 3, 4 and 7 | USPA, CFR and FAA readings; A5 and A12 exist only for LSPC's waiver and canopy list |
| `#about` | `src/components/AboutPage.tsx` | **Generic** frame, LSPC's last paragraph | Row 6 |

All four LSPC-only pages share one difficulty: `public/` is copied whole into every build, and two routes render whatever the address says. Taking a page out of `SITE_PAGES` hides the link and leaves the page, its data and the sign photo served.

### The relay

**LSPC-only as deployed; generic as code.** `relay/src/station.ts:5,9` fixes the TAF station (KOFF) and the NBM station (KPMV), and `:15-20` the origins it answers; `relay/wrangler.toml:6` names the Worker; `relay/src/nbm.ts:43-44` seeds its searches with KPMV's byte offsets in NOAA's files (the code finds any station from 0, by the plan); `relay/src/relay.ts:50` and `nbm.ts:53` send a User-Agent naming the repository. Cloudflare deploys the folder from `main` on merge, so a change to it is a deploy.

What makes it hard:

- **Three imports cross from the app into the folder:** `src/config/tafRelay.ts:15` (which `vite.config.ts:6` imports in turn), `src/domain/sourceProvenance.ts` (its `RELAY_STATION`) and `scripts/liveSite.ts:40`. The plan moves the station constants under `src/config/` so the relay is a folder nothing imports from.
- **One setting means two things.** `TAF_RELAY_URL`, and `TAF_RELAY_SET` from it, is read as "the nearest TAF comes through the relay" (`TafPanel.tsx:77,153-155`, `sourceProvenance.ts:76,83`) and as "the NBM rows exist" (`DataFreshness.tsx:37`, `src/api/nbm.ts:31-32`). A DZ whose nearest TAF is the NWS's and whose relay serves only NBM, or the reverse, has no setting.
- **The NBM path takes no station.** `nbmRelayUrl` (`tafRelay.ts:30-32`) is the relay's one fixed path, so a config that kept LSPC's relay address would draw KPMV's cloud bases on another DZ's card. The card would say "bulletins for KPMV" (`CeilingSkyPanel.tsx:189`, read from the bulletin), and draw them all the same. The relay answers any page on the account's `github.io` origin, so the origin check would not stop it.
- **The fixture build shows NBM rows with no relay** (`DataFreshness.tsx:37`, `src/api/nbm.ts:30`), from KPMV's blocks: an SDAZ fixture build prints rows the live SDAZ page would never have.

### The page counter

**LSPC-only as configured; generic as code.** `src/config/pageCount.ts:21` is the maintainer's GoatCounter endpoint and `:27` the one host whose views count, derived from `SITE_URL`. `src/domain/pageCount.ts` is pure and takes both as arguments. A null endpoint already turns counting off (`src/api/pageCount.ts:84-85`).

What makes it hard: the endpoint is typed a second time in the build's policy (`vite.config.ts:28`), which does not import the config on purpose, and `tests/pageCount.test.ts:84-95` reads the policy out of `vite.config.ts` as text to hold the two together. The opt-out flag is the browser's `skipgc` for the whole origin (`src/api/pageCount.ts:8-11`). The Share page prints "so the site can count how many visits began with a scan" whether or not a counter is set (`SharePage.tsx:68-71`).

### The Share page's QR code

**Generic as a page; the committed code is LSPC's.** `src/domain/qrPath.ts` draws any rows. `src/config/shareQrRows.ts` holds the rows for LSPC's address, written by `scripts/shareQr.ts`; `tests/sharePage.test.ts:34-48` makes the code again and fails if they differ, and holds the address to the build's default base. A second DZ needs its own rows from its own address, or no Share page until it has one (row 6).

### The workflows

| Workflow | LSPC-only or generic | Why |
|---|---|---|
| `.github/workflows/ci.yml` | **Generic** | The four gates; names nothing |
| `.github/workflows/deploy.yml` | **Generic**, with one gap | Builds with no `BASE_PATH`, so the base is `vite.config.ts`'s `/lspc-weather/` default; picks no config. It also starts `live-site.yml` |
| `.github/workflows/live-site.yml` | **Generic** check, LSPC's defaults | `scripts/liveSite.ts:47` defaults to `SITE_URL`; its page list (`:53-71`) holds the four research pages; it counts five buttons on each bar and two Canopy cards as literals (`:270,284,303`). The `late-evening` leg pins the clock at 2026-10-31T04:45Z, which is 11:45 PM in LSPC's zone and 9:45 PM in SDAZ's, so the fault it exists to catch would not be reached there |
| `.github/workflows/sky-parity.yml` | **Generic** checks, LSPC's station | METAR and TAF decode parity, the SIM text and the pilot links hold for any station through `SITE`; the test title "opens Plattsmouth in the current Chart Supplement edition" (`scripts/pilotLinks.live.ts:28`), the `state=NE` in `scripts/skyParity.live.ts:282` and the two comparison reports it prints are LSPC's. Opens issues in this repository |
| `.github/workflows/comparisons.yml` | **LSPC-only** | The markschulze.net and usairnet comparisons, eight times a day, feeding `#parity` |
| `.github/workflows/parity-summary.yml` | **LSPC-only** | Builds `public/parity/summary.json`, archives under `data/parity/`, commits to `main`, runs the default-model check |
| `.github/workflows/forecast-keep.yml` | **LSPC-only** (research); the script reads `SITE` | Keeps the forecasts for the DZ's point on the `forecast-archive` branch for the ceiling and wind-error pages |
| `.github/workflows/surface-wind-sample.yml` | **LSPC-only** | The standing sampler against KPMV; its seventeen-minute step is argued from KPMV's twenty-minute cadence (`:65-71`) |
| `.github/workflows/ceiling-data-refresh.yml` | **LSPC-only** | `CEILING_SITES: 'DZ:40.8703:-96.1085,PMV:40.9484:-95.9174'` typed at `:59`; rebuilds both research data files and commits them to `main` |
| `.github/workflows/cloud-cover-fetch.yml` | **Generic** by its inputs, LSPC's by its default | Takes dates and sites as inputs; with no sites it reads `scripts/cloudCoverFetch.py:91`, where the DZ's point is typed |

The workflows are outside this round (the brief: do not touch `.github/`), so these are for the last pass.

## Wording that is LSPC's, not just its values

Each is a sentence whose shape assumes LSPC's situation, so a value swapped in leaves it wrong or odd. Quoted as rendered for LSPC.

1. **Surface wind, first line** (`SurfaceWindPanel.tsx:168-173`): "Observed at KPMV (11 mi ENE of the DZ), ...: the latest report, not a forecast." Assumes a station away from the field.
2. **Surface wind, second line** (`:178-181`): "It cannot show a wind that is changing now, or the wind at the DZ."
3. **Disclaimer** (`DashboardDisclaimer.tsx:14,45,98`): "not endorsed or approved by USPA, LSPC, or any instructor or S&TA"; "Observations are from KPMV, about 11 mi ENE of the drop zone, not from the field".
4. **Disclaimer, closed section** (`:60-63`): "read at their sources on 2026-09-22 and 2026-09-23 ...; the club wind tiers are transcribed from an undated photo of the posted sign."
5. **Header** (`App.tsx:386-388`): "LSPC Weather"; "... (NE69) · Weeping Water, NE · obs from KPMV".
6. **TAF card** (`TafPanel.tsx:127-128`): "KPMV issues none. Regional guidance, not field-specific to NE69."
7. **TAF card, the farther-station note** (`:153-155`): "... is nearer, but its TAF is issued by the USAF and the NWS feed this page reads does not carry it."
8. **Winds aloft** (`WindsAloftPanel.tsx:267-269`): "Showing key altitudes to 10,000 ft (LSPC's usual max)."
9. **Drift, airspeed fact** (`thresholds.ts:994-995`, printed at `ExitSeparation.tsx:181`): "LSPC's Cessna 182s typically fly jump run at about 75 to 80 kt indicated (the maintainer, 2026-11-24; confirmation asked on the citations page), so the airspeed box opens on 75 kt."
10. **Drift, jump-run image key** (`JumpRunMap.tsx:218-222`): "Blue cross: the drop zone's GPS point, as the maintainer believes it (2026-11-24; not confirmed against a pilot's GPS). Orange ring: the landing area."
11. **Density altitude subtitle** (`DensityAltitudePanel.tsx:28`): "C-182 climb performance".
12. **Gust flags** (`advisories.ts:175-180,463,467`): "the LSPC waiver gust ceiling for this experience tier (gusts measured over the last 30 min)".
13. **Tier guidance** (`thresholds.ts:1138-1139`): "LSPC waivered limit (students, 21+ jumps): max wind 18 mph, gusts under 20 mph. Club policy: an excursion above the BSR wind limits is to be approved on site by at least a USPA instructor, with the S&TA consulted if available."
14. **Round-reserve and hop-and-pop facts** (`thresholds.ts:811-812,1005-1006`): "no student rig at LSPC carries a round reserve"; "hop-and-pop exits at LSPC are well below 10,000 ft MSL".
15. **Settings, on a student profile** (`SettingsPanel.tsx:65-67`): "or the LSPC waiver's posted tier".
16. **Pilots list** (`AdvisoryPanel.tsx:148-150`): "The ground-wind limits for students and the club waiver are on the Jumpers tab".
17. **Chart Supplement link** (`sources.ts:294`): "Plattsmouth (KPMV), the nearest public airport; NE69 is private-use and has no entry."
18. **Wing loading** (`WingLoadingPanel.tsx:72,91,151,161`): "student canopies (PD Navigator)"; "Navigator (sq ft)"; "Gear is one student rig weighed (about 32 lb)".
19. **About** (`AboutPage.tsx:68-72`): "She sets what it should do, decides what ships, and supplies the facts about the drop zone, which the cards date and attribute to her."
20. **Citations asks** (`citationsChecklist.ts:230,270-272,294,374`): "Is that how separation is counted at LSPC"; "Are the club's student canopies all Navigators"; "Brown's Airport is at 1,182 ft MSL"; "a field 12 miles from the station".

Also in the club's voice and generic by intent: "the club" in `dzLinks.ts` data, and "this DZ" in A8, A9 and A11, which name no place.

## Values held in two places

| Value | First place | Second place | Agree? |
|---|---|---|---|
| KPMV's position | `site.ts:97-98`: 40.9502, -95.9179 | `ceiling-data-refresh.yml:59` and `scripts/cloudCoverStations.ts:33`: 40.9484, -95.9174 ("the FAA's") | **No**: about 0.13 mi apart. The fixture has a third, 40.95025, -95.9178889 (`iemNebraska.ts:28-29`) |
| Station distance | Worked: 11.38 mi, printed "11 mi" | `citationsChecklist.ts:374`: "a field 12 miles from the station"; comments say "~11.5 mi" (`site.ts:238`, `forecastGustNote.ts:15`) and "roughly 12 miles" (`site.ts:10`) | **No** |
| The DZ's point | `site.ts:80-81` | `ceiling-data-refresh.yml:59`; `scripts/cloudCoverFetch.py:91`; `tests/geo.test.ts:6` uses 40.8687, -96.1088 and `tests/sun.test.ts:5-6`, `tests/sunPanel.test.ts:7-8` the old point 40.8675, -96.11 | The workflow and the script agree with `site.ts`; the tests use other points on purpose or by age |
| The reporting station's id | `site.ts:93` | `relay/src/station.ts:9`; typed in strings at `sources.ts:150,264`, `TafPanel.tsx:127`, `CeilingSkyPanel.tsx:238`, `OpenMeteoCredit.tsx:41`, `WindsMethodPage.tsx:64`, `sitePages.ts:50,64`, `forecastGustNote.ts:60,64` | Yes, by hand |
| The first TAF station | `site.ts:110` | `relay/src/station.ts:5`; `ErrorBoundary.tsx:45` | Yes, by hand |
| The time zone | `site.ts:126` | `scripts/usairnetCompare.live.ts:52` | Yes, by hand |
| The four tiers | `thresholds.ts:1110-1115` | `CitationsPage.tsx:256-257`, typed; `docs/lspc-waivered-wind-limits.md` | Yes, by hand |
| The field's elevation | `site.ts:82` | `citationsChecklist.ts:294,374`; `src/api/fixtures/openMeteo.ts:8` (360 m); literals in `tests/exitSeparation.test.ts:24`, `tests/densityAltitude.test.ts:44`, `tests/jumpRunMap.test.ts:266`, `tests/windsObserved.test.ts:16` | Yes, by hand |
| The count endpoint | `pageCount.ts:21` | `vite.config.ts:28` | Yes, held by a test |
| The deployed address and its path | `site.ts:251` | `vite.config.ts:76`; `relay/src/station.ts:16` (origin); `shareQrRows.ts` (encoded) | Yes, held by tests |
| IEM's network | `site.ts:95,145` | `sources.ts:145` | Yes, by hand |

## Domain modules that import the config

`src/domain/` is meant to be pure, and seven of its files import a config module, so they read LSPC's values without being handed them: `advisories.ts:16` (`SITE`, for the station's id, the elevation and the zone, and `thresholds`), `sourceProvenance.ts:2` (`SITE`, `sources` and the relay's station), `modelCompare.ts:1` (`WINDS_ALOFT_LEVELS_AGL`), `paritySummary.ts:19` and `windErrors.ts:30` (`SITE.timeZone`), `wingLoading.ts:1` (types only) and `citationAnswers.ts` (the checklist). A config picked at build time reaches them as it reaches any module; a config passed in at run time, or two configs in one test run, does not.

## Scripts

Twelve scripts read `SITE` and so follow the config once `site.ts` does: `forecastKeep.ts`, `liveSite.ts`, `nwsGustArchive.ts`, `reportCadence.ts`, `runSplit.live.ts`, `schulzeCompare.live.ts`, `schulzeFetch.ts`, `skyParity.live.ts`, `surfaceWindCompare.live.ts`, `usairnetCompare.live.ts`, `shareQr.ts` (through `share.ts`) and `pilotLinks.live.ts` (through `sources.ts`).

What they hold of LSPC's beyond that (83 lines in 21 files by the plan's pattern):

| Where | What | Kind |
|---|---|---|
| `scripts/cloudCoverFetch.py:91,102,109` | The DZ's point typed; the default site id `PMV`; a User-Agent | Python cannot import `site.ts`: it needs the JSON, which is one of the contract's reasons for JSON |
| `scripts/cloudCoverStations.ts:32-44` | Fourteen Nebraska stations with positions, and eight pairings | Research |
| `scripts/ceilingChartData.ts:126,188-189,216`, `ceilingSummary.ts:54-133`, `windErrorsData.ts:128-194`, `rrfsCloudVsKpmv.ts`, `surfaceRows.ts:17,84,98`, `keptInputs.ts:66`, `nwsGustArchive.ts:73-86`, `keptForecastsVsKpmv.ts`, `cloudCoverSummary.ts:62` | "KPMV" typed in titles, labels and one filter (`r.site !== 'KPMV'`) | Research; the contract: the scripts stop hard-coding the station only where a phase already touches them |
| `scripts/usairnetCompare.live.ts:52,119`, `skyParity.live.ts:282` | `America/Chicago` and `state=NE` typed beside values read from `SITE` | A value typed twice |
| `scripts/liveSite.ts:53-71,214,270,284,303` | The page list and three literal counts | The check that travels; reads the config last |
| `scripts/pilotLinks.live.ts:28` | A test title naming Plattsmouth | Wording |
| `scripts/reportCadence.ts:16-20` | Measures the interval from `data/parity/metar-*.jsonl.gz` | Reads this repository's archive, so it does not travel (plan) |
| Eight User-Agents: `cloudCoverFetch.py:109`, `fewHistory.py:24`, `forecastKeep.ts:28`, `pilotLinks.live.ts:22`, `simText.live.ts:50`, `skyParity.live.ts:43`, `surfaceWindCompare.live.ts:66`, `usairnetCompare.live.ts:51` | The repository's name and address | Last pass |

`scripts/dzSourceSurvey.py`, `dzImageryTiles.mjs` and `dzImageryCrop.mjs` take their point as arguments and hold nothing of LSPC's.

## Fixtures and tests

**The fixtures are one station's.** `npm run dev` and the fixture build read `src/api/fixtures/`: KPMV's report three ways, Offutt's TAF, KPMV's two NBM blocks, six Nebraska stations, an NWS gridpoint and an Open-Meteo profile over ground at 360 m. The contract proves SDAZ on fixtures ("SDAZ renders on fixtures"), and four things follow from the code as read (none was run):

- The station on a fixture report is the config's, not the fixture's: `normalizeIemCurrent(rec, stationId)` (`src/domain/iem.ts:60,89`) labels whatever record it is given, and `src/api/iem.ts:21` falls back to the first record when none matches. An SDAZ fixture build would show "KP08" above the raw text "KPMV 271320Z AUTO ...".
- The TAF fixture is parsed as the config's first station (`src/api/nws.ts:224-225`): Offutt's text under KIWA's name.
- The Nearby METARs card would find none of its stations in `IEM_NEBRASKA_FIXTURE` and print a row of "no report" for each (`src/domain/nearbyMetars.ts:42-44`).
- The winds table would be worked from samples over ground 327 ft below SDAZ's field. What the Surface row then shows was not worked out.

So SDAZ needs fixtures of its own, or fixtures made from the config's station ids, before the "no LSPC word" test can pass or mean anything.

**Tests.** 106 test files; 55 name KPMV, LSPC, NE69, Offutt or OAX (the plan's five words; 53 of 102 on 2026-11-30); by the plan's count pattern, 516 lines in 78 files under `tests/`. 46 files under `tests/` import a module under `src/config/`. 133 assertions in 39 files name an LSPC word (command 4 under "Counts"); the figure in brackets after a file below is its share of those. The files fall in three kinds:

| Kind | Files | What the moves need |
|---|---|---|
| **Pin LSPC's rendered words or values** | `advisories` (9), `forecastAdvisories` (6), `thresholds` (5), `profileSelector` (3), `surfaceWindRows` (5), `hourlyChart` (2), `waiverSign`, `ownLimits`, `disclaimer` (2 and the fingerprint), `tafPanel` (12), `panels`, `sourceProvenance` (11), `reportAge` (2), `windsObserved`, `trialLayout` (3), `exitSeparation`, `jumpRunMap`, `wingLoading`, `views`, `sources`, `citationsPage`, `citationAnswers`, `ceilingSkyClouds`, `ceilingSkyNbm`, `sharePage` (2), `pageCount` (7), `favicon`, `tafRelay` (4), `nbmRelay` (13), `nbmApi`, `reviewUiApi` (2), `liveSite` (2), `nearbyMetars`, `geo`, `radarGeo` | **A config-aware form**: each runs against LSPC's config by name and keeps its assertions, which is the "LSPC unchanged" proof at the unit level. None may be loosened to pass under SDAZ |
| **Use KPMV, Offutt or a Nebraska point as sample input to a pure function** | `normalize`, `nws`, `taf`, `iem`, `usairnet`, `flightCategory`, `nbm`, `windsAloft`, `sun`, `sunPanel`, `densityAltitude`, `skyDays`, `format`, `gridpointFreshness`, `openMeteoUsage`, `observationFetch`, `sourceLog`, `liveIssue`, `tafParity`, `chartSupplement` | Nothing: sample data for a sample station (the plan's "Fixtures and tests" row) |
| **Research** | `paritySummary`, `parityPage`, `parityArchive`, `paritySvg`, `windErrors`, `windErrorsFile`, `ndfdGust`, `keptForecasts`, `chances`, `ceilingHeights`, `ceilingRefresh`, `ceilingErrorsPage`, `cloudCoverSources`, `stationPairs`, `surfaceRows`, `surfaceWindSources`, `liveVsArchive`, `runSplit`, `runAge`, `modelCompare`, `talkPage`, `forecastKeep`, `schulzeMethod` | Stay with LSPC; several read `data/parity/` and `public/` |

Tests that pin something a move changes in kind, not in value:

- `tests/disclaimer.test.ts:86-93`: one hash of one DZ's words.
- `tests/pageCount.test.ts:84-95` and `tests/favicon.test.ts:62-66,86-94`: read `vite.config.ts` as text (`?raw`) for the policy and the base, so a policy built by a function from the config fails them as written.
- `tests/readingLog.test.ts`: every citation has exactly one log entry, so `lspcWaiver` and `pdNavigator` cannot be optional in one file and required in the other.
- `tests/views.test.ts:47` and `tests/trialLayout.test.ts:56-69`: the Canopy tab is both cards; the trial's places are the Jumpers tab's cards, each once.
- `tests/sharePage.test.ts:34-48`: the committed rows are the script's for the address.
- `tests/thresholds.test.ts`: "every test passes with any of the three" visibility settings (CLAUDE.md); a derived setting has to keep that.

## Recommended order for the moves

The contract runs the rows in its own order, 1 to 7. This is a recommendation to the session that starts phase 2, not a decision: it puts the smallest and safest first, and it differs from the contract's order in four places, each with its reason in the table: row 5 goes first; rows 1 and 2 go together as values, with row 1's optional parts later; row 7 goes ahead of rows 6, 3 and 4; and row 6 goes ahead of rows 3 and 4.

**Before any move** (not moves, and each is in the contract already):

- The saved before-and-after comparison of LSPC's rendered pages on the fixture build, with the clock pinned (the Winds aloft readout, report ages and night shading change with the minute), taken at `e7b184c`.
- The list of what that comparison cannot see, so each is checked by hand or by its own test: the twelve storage keys, the `<title>`, description and policy `<meta>` of the built `index.html`, the list of files in `dist/`, the relay's origins, the QR rows, anything a reader's stored profile changes.
- The written list of LSPC's words as a test, run against the built pages and the file list, not only against rendered components.

| Step | Move | Why here | Proven by "LSPC's pages unchanged" alone? |
|---|---|---|---|
| 1 | **Row 5, the links.** `DZ_LINKS` from the config | One file of data; the component, its empty state and its tests exist | Yes for LSPC. SDAZ's list is one render |
| 2 | **Rows 1 and 2, values only, same shape.** `site.ts` builds `SITE`, `NEARBY_*` and the derived constants from the config; every export keeps its name and type | 319 lines in 77 files read these exports and none changes. Every later step reads through them | **Yes.** No branch is added, so LSPC's pages are the whole proof |
| 3 | **Row 2, the typed copies.** The station ids, state and network typed in `sources.ts`, `TafPanel.tsx`, `ErrorBoundary.tsx`; the relay's station constants out of `relay/` (three imports) | Removes the second copies before anything can drift; small diffs | Yes for the copies. The TAF card's two sentences (wording 6 and 7) are new branches: no |
| 4 | **SDAZ's fixtures**, or fixtures made from the config's ids | Not a row, and nothing after this can be proven for SDAZ without it | Not applicable: LSPC's fixtures do not change |
| 5 | **Row 7, what only LSPC has**, as things a config leaves out: research routes and list entries, `public/` filtered per config, relay null, counter null, the two comparison notes, the canopy card. Ahead of the contract's order | Until the research pages, the sign photo and the talk are out of the build, no SDAZ build can pass the word test whatever else is done, so rows 6, 3 and 4 could not be proven for SDAZ. Mostly gates, little wording | The "present" side: yes. Every "absent" side: no, each needs its own test, proven by breaking it |
| 6 | **Row 6, the words**: header, title and description at build time, the disclaimer's names with a fingerprint per config, `SITE_URL`, `REPO_URL` and the base from the environment, the QR rows, the storage prefix, the credit line | After row 7 because the page list and the Share and counter wording settle there. The storage prefix and the disclaimer tap need a decision first (below) | The substitutions: yes. The credit line changes LSPC's `#about` by design and is excepted by name. The storage keys are not in the pages at all |
| 7 | **Row 1, the optional parts**: no identifier, no GPS point, landing areas as named pins, a station on the field | Ahead of rows 3 and 4 but after the words: it is new drawing in `JumpRunMap.tsx` and four reworded sentences | No. LSPC's config has every one of these, so its pages exercise none of the new branches |
| 8 | **Row 3, how it jumps**: the table's top and fold, the exit box, the aircraft list and airspeed, the subtitle, the visibility setting derived from the exit altitudes | Touches the Drift card and `thresholds.ts`; needs the list-of-aircraft question answered | LSPC's side: yes. An empty exit box and a derived visibility row: no |
| 9 | **Row 4, limits and facts**: the tier type widened, the empty list, the selector, Settings, the Pilots note, the three gust strings, the three facts, A1, A5, the reading log, the sign | Last of the moves: it changes the flag code and the most-pinned wording (`tests/advisories.test.ts` alone has 55 matching lines), and its blank state is where silence reads as an all-clear | The data: yes. No tiers, no facts, and the plan's two new lines: no |
| 10 | **The last pass**: comments, `window.LSPC_DEBUG`, User-Agents, scripts, workflows, the count taken again | The contract's phase 3 | Yes |

**Where rows share files.** The contract asks which rows could run as lanes in worktrees. Sixteen files are touched by more than one row: `App.tsx` (rows 1, 4, 6, 7), `site.ts` (1, 2, 3, 6), `thresholds.ts` (1, 3, 4, 6, 7), `advisories.ts` (1, 2, 4, 6), `citationsChecklist.ts` (1, 3, 4, 7), `CeilingSkyPanel.tsx` (1, 2, 4, 7), `TafPanel.tsx` (1, 2, 6, 7), `SurfaceWindPanel.tsx` (2, 4, 7), `DashboardDisclaimer.tsx` (2, 4, 6), `WindsAloftPanel.tsx` (1, 2, 3), `sources.ts` (1, 2), `vite.config.ts` (6, 7), `CitationsPage.tsx` (4, 6), `AdvisoryPanel.tsx` (2, 4), `tafRelay.ts` (2, 7), `sourceProvenance.ts` (2, 7). Only row 5 shares none. Rows 3 and 4 share `thresholds.ts` and the Drift card; rows 1 and 2 share `site.ts` and are one step above for that reason. So lanes would meet at merge in those sixteen; steps 1, 4 and the research half of step 5 are the ones that can run beside another step.

**To settle before the step that needs it**, none of them this lane's to decide:

- Before step 5: whether the relay's one setting splits into its two meanings, and how a build leaves files out of `public/`.
- Before step 6: whether two instances may be served from one origin. If so, the storage prefix and the disclaimer's stored tap have to carry the DZ, and LSPC's existing keys have to keep working. And what the Share page shows with no address.
- Before step 7: where a DZ's standing note (SDAZ's hazards) and a restricted landing area's caveat are drawn.
- Before step 8: what the Density altitude subtitle prints for a list of aircraft, which aircraft's airspeed the box opens on, and what the Drift card says where the DZ posts its own jump run.

## Counts and the commands that made them

Taken at `e7b184c`, from the worktree's root. To take a count again after the moves, put the commit being counted (or `HEAD`) where `e7b184c` stands.

**1. The plan's count** (its own command, `docs/dz-template-plan.md`, "What is generic and what is LSPC's"):

```
P='LSPC|KPMV|Plattsmouth|KOFF|Offutt|NE69|Weeping Water|lspc-taf-relay|lspc-weather|1182|America/Chicago'
S='src scripts relay .github public index.html package.json vite.config.ts'
git grep -I -E "$P" e7b184c -- $S | wc -l        # lines
git grep -I -l -E "$P" e7b184c -- $S | wc -l     # files
git grep -I -h -E "$P" e7b184c -- $S | grep -c -E '^\s*(//|/\*|\*|#|<!--|\{/\*)'   # whole-line comments
```

Result: **424 lines in 113 files, 223 of them whole-line comments** (423 in 114, with 223 comments, at `758d355` on 2026-11-30). The comment test is by the line's first characters, so a line inside a block comment that does not start with `*`, and a JSX comment's later lines, count as code: the 223 is a floor.

| Area | Lines | Files |
|---|---|---|
| `src/config` | 68 | 12 |
| `src/components` | 54 | 21 |
| `src/domain` | 105 | 28 |
| `src/api` | 25 | 12 |
| `src/hooks`, `src/styles`, `src/App.tsx` | 3, 2, 5 | 1, 1, 1 |
| `src` in all | 262 (168 comments) | 76 |
| `scripts` | 83 | 21 |
| `relay` | 19 | 5 |
| `.github` | 8 | 3 |
| `public` | 45 | 5 |
| `index.html`, `package.json`, `vite.config.ts` | 3, 2, 2 | 1, 1, 1 |
| **Total** | **424** | **113** |

Outside that scope, by the same pattern: `tests` 516 lines in 78 files, `docs` 572 in 55, `README.md` 43, `CLAUDE.md` 23, `data` 246 in 8.

For the contract's "count of site-specific lines outside the config", run the same command with the config's own path left out of `S`, once lane A has placed it; if the configs land under `src/`, add `':!<that path>'` to the path list.

**2. The acceptance search over `src/`** (the brief's lane B, line 1: LSPC, KPMV, Brown's, NE69, Weeping Water, Offutt, a Nebraska coordinate, the deployed address):

```
A='LSPC|lspc|KPMV|Brown|NE69|Weeping Water|Offutt|KOFF|amelia-m|\b4[01]\.[0-9]{3,}|-9[5-7]\.[0-9]{2,}'
git grep -I -c -E "$A" e7b184c -- src | awk -F: '{s+=$3; n++} END {print s, n}'
```

Result: **316 lines in 79 files.** `lspc` in lower case catches the storage keys and the two addresses; the two number forms catch a latitude of 40 or 41 with three or more decimals and a longitude of -95 to -97 with two or more (27 lines, in `site.ts`, `iemNebraska.ts`, `paritySummary.ts` and `surfaceRows.ts`).

**3. Uses of `site.ts`'s exports:**

```
git grep -c -E "SITE\.|SITE\b|METAR_STATION_OFFSET|NEARBY_METAR|WINDS_ALOFT_LEVELS_AGL|DZ_ON_RADAR_IMAGE|SITE_URL|REPO_URL|repoDoc|offsetFromDz|RADAR_IMAGE" e7b184c -- src scripts tests vite.config.ts relay | grep -v 'src/config/site.ts' | awk -F: '{s+=$3; n++} END {print s, n}'
```

Result: **319 lines in 77 files** (157 in 43 files under `src/`, 39 in scripts, 123 in tests; one is a comment's capital "SITE" in `radarGeo.ts:4`).

**4. Tests:** `git grep -l -E 'KPMV|LSPC|NE69|Offutt|OAX' e7b184c -- 'tests/*.test.ts' | wc -l` gives **55** of the 106 files ending `.test.ts`. The 133 assertions in 39 files are from `git grep -n -E "(toContain|toMatch|toBe|toEqual|includes|not\.toContain)\(.*(LSPC|KPMV|Plattsmouth|KOFF|Offutt|NE69|Weeping Water|Brown|lspc|1,182|1182|12 mi|11 mi|C-182|Cessna|Navigator|waiver|amelia-m|Lincoln|Omaha|OAX)" e7b184c -- tests`, which also catches six lines of `reportAge.test.ts` that say "12 min" and are not about a place, so 127 name one.

**5. Storage keys:** `git grep -n -E "'lspc:[a-zA-Z]+'" e7b184c -- src` gives **12**.

## Index: every file under `src/` that holds something of LSPC's

The 79 files of the acceptance search, each with its count of matching lines, the row or rows it belongs to, and what kind of thing it holds. "Comment" means every matching line is a comment by the test above. Then 46 files the search does not name.

| File | Lines | Rows | Kind |
|---|---|---|---|
| `src/App.tsx` | 13 | 1, 4, 6, 7 | Header wording, eight storage keys, the debug handle, the default tier, the research routes |
| `src/api/citationAnswers.ts` | 1 | 6 | Storage key |
| `src/api/fixtures/iemCurrent.ts` | 2 | 2 | Fixture: KPMV |
| `src/api/fixtures/iemNebraska.ts` | 14 | 2 | Fixture: six Nebraska stations |
| `src/api/fixtures/metar.ts` | 3 | 2 | Fixture: KPMV |
| `src/api/fixtures/nbm.ts` | 4 | 2, 7 | Fixture: KPMV's NBM blocks |
| `src/api/fixtures/observation.ts` | 3 | 2 | Fixture: KPMV |
| `src/api/fixtures/taf.ts` | 2 | 2 | Fixture: Offutt's TAF, issued by OAX |
| `src/api/nbm.ts` | 2 | 7 | Comment; reads the relay setting |
| `src/api/nearbyMetars.ts` | 1 | 2 | Comment; the fixture's name |
| `src/api/nws.ts` | 2 | 2, 7 | Comment; reads the relay setting |
| `src/api/openMeteoUsage.ts` | 1 | 6 | Storage key |
| `src/api/pageCount.ts` | 1 | 7 | Comment; the origin-wide opt-out |
| `src/api/sourceLog.ts` | 3 | 6 | Storage key; comments on the debug handle |
| `src/api/tafChain.ts` | 1 | 2 | Comment |
| `src/components/CeilingSkyDays.tsx` | 1 | 2 | Comment |
| `src/components/CeilingSkyPanel.tsx` | 3 | 1, 2, 4, 7 | "usairnet KPMV page"; the cloud comparison; the zone |
| `src/components/CitationsPage.tsx` | 1 | 4, 6 | Comment by the search; the tiers and the preamble typed (found by "club") |
| `src/components/DashboardDisclaimer.tsx` | 3 | 2, 4, 6 | "LSPC" twice; storage key; the station sentence |
| `src/components/ErrorBoundary.tsx` | 1 | 2 | Typed link to Offutt's TAF |
| `src/components/MetarPanel.tsx` | 2 | 2 | Comment; values through `SITE` |
| `src/components/NearbyMetarsPanel.tsx` | 2 | 2 | Comment; values through `SITE` |
| `src/components/OpenMeteoCredit.tsx` | 2 | 7 | "KPMV's reported wind" on the wind-errors scope |
| `src/components/ParityContext.tsx` | 1 | 7 | Research |
| `src/components/ParityPage.tsx` | 6 | 7 | Research |
| `src/components/ParityTimeline.tsx` | 2 | 7 | Research |
| `src/components/ProfileSelector.tsx` | 1 | 4, 6 | The "LSPC waiver" button |
| `src/components/SectionalPanel.tsx` | 2 | 1 | Comment; the identifier in the subtitle through `SITE` |
| `src/components/SettingsPanel.tsx` | 2 | 4 | "the LSPC waiver's posted tier" |
| `src/components/SurfaceWindPanel.tsx` | 2 | 2, 4, 7 | The club citation test; comment; the station lines through `SITE` |
| `src/components/TafPanel.tsx` | 5 | 1, 2, 6, 7 | "KPMV issues none", "NE69", the USAF sentence |
| `src/components/WindErrorsPage.tsx` | 8 | 7 | Research |
| `src/components/WindsAloftPanel.tsx` | 4 | 1, 2, 3 | "(LSPC's usual max)"; comments |
| `src/components/WindsMethodPage.tsx` | 2 | 1, 7 | KPMV counts; the club's pin |
| `src/components/WingLoadingPanel.tsx` | 4 | 7 | The club's sizes |
| `src/components/common/WaiverSignLink.tsx` | 2 | 4 | The sign photo's path |
| `src/components/sitePages.ts` | 2 | 6, 7 | Two labels naming KPMV |
| `src/config/canopies.ts` | 2 | 7 | The club's sizes |
| `src/config/citationsChecklist.ts` | 6 | 1, 3, 4, 7 | Typed figures and club asks |
| `src/config/cloudComparison.ts` | 1 | 7 | Comment; KPMV's figures |
| `src/config/dzLinks.ts` | 5 | 5 | The club's links |
| `src/config/forecastGustNote.ts` | 8 | 7 | KPMV's figures and sentence |
| `src/config/pageCount.ts` | 4 | 7 | The endpoint |
| `src/config/readingLog.ts` | 2 | 4 | The club citation's log entry |
| `src/config/simGlossary.ts` | 1 | 4 | Comment |
| `src/config/site.ts` | 31 | 1, 2, 3, 6 | The values |
| `src/config/sources.ts` | 8 | 1, 2 | Typed state, network, station and airport |
| `src/config/tafRelay.ts` | 3 | 2, 7 | The relay's address |
| `src/config/thresholds.ts` | 21 | 1, 3, 4, 6, 7 | Tiers, the club citation, three facts, labels |
| `src/config/views.ts` | 1 | 4, 7 | Comment; the Canopy tab's cards |
| `src/domain/advisories.ts` | 6 | 1, 2, 4, 6 | The three gust strings; comments |
| `src/domain/ceilingHeights.ts` | 3 | 7 | Comment; research |
| `src/domain/ceilingRefresh.ts` | 3 | 7 | Research: two messages naming KPMV |
| `src/domain/chances.ts` | 5 | 7 | Comment; research |
| `src/domain/cloudCoverSources.ts` | 5 | 7 | Comment; research |
| `src/domain/flightCategory.ts` | 1 | none | Comment |
| `src/domain/iem.ts` | 1 | none | Comment |
| `src/domain/keptForecasts.ts` | 6 | 7 | Comment; research |
| `src/domain/liveSite.ts` | 1 | 2 | Comment |
| `src/domain/liveVsArchive.ts` | 2 | 7 | Comment; research |
| `src/domain/nbm.ts` | 1 | 7 | Comment |
| `src/domain/ndfdGust.ts` | 7 | 7 | Comment; research |
| `src/domain/nearbyMetars.ts` | 2 | 2 | Comment |
| `src/domain/normalize.ts` | 7 | 3 | Comment: the level lists' reasons at this field |
| `src/domain/pageCount.ts` | 2 | 7 | Comment |
| `src/domain/paritySummary.ts` | 2 | 7 | Research |
| `src/domain/sourceProvenance.ts` | 8 | 2, 7 | Comment; the chip's reasons read the relay's station |
| `src/domain/stationPairs.ts` | 1 | 7 | Comment; research |
| `src/domain/sun.ts` | 1 | none | Comment |
| `src/domain/surfaceRows.ts` | 6 | 7 | Research: `OLD_POINT` |
| `src/domain/surfaceWindSources.ts` | 2 | 7 | Comment; research |
| `src/domain/taf.ts` | 11 | none | Comment: Offutt's TAF as the worked example |
| `src/domain/tafParity.ts` | 1 | 7 | Comment |
| `src/domain/types.ts` | 3 | none | Comment |
| `src/domain/units.ts` | 1 | 4 | Comment |
| `src/domain/usairnet.ts` | 7 | 7 | Comment; research |
| `src/domain/windErrors.ts` | 12 | 7 | Research: six titles naming KPMV |
| `src/hooks/useWeatherData.ts` | 3 | 2 | Comment; values through `SITE` |
| `src/styles/app.css` | 2 | 4 | Comment |

Files the search does not name, found by a wider search (Plattsmouth, Omaha, Lincoln, OAX, Nebraska, `NE_ASOS`, `America/Chicago`, Central time, Cessna, C-182, 1,182, 1,204, Navigator, usairnet, the winds tool's name, GoatCounter, waiver, club) or by their imports:

| File | Rows | What it holds |
|---|---|---|
| `src/components/DensityAltitudePanel.tsx` | 3 | "C-182 climb performance" |
| `src/components/DriftPanel.tsx` | 3 | Exit options to 13,000; the box opens on 10,000 |
| `src/components/ExitSeparation.tsx` | 3, 4 | The box opens on the club's airspeed; the fact sentence |
| `src/components/JumpRunMap.tsx` | 1 | The GPS point, the ring, the framing, the caption |
| `src/components/AdvisoryPanel.tsx` | 2, 4 | "the club waiver"; the interval |
| `src/components/DzLinks.tsx` | 5 | Draws the list |
| `src/components/AboutPage.tsx` | 6 | Who makes it |
| `src/components/AppFooter.tsx` | 6, 7 | The sign-off; the page list |
| `src/components/MoreMenu.tsx` | 7 | The Canopy line; the page list |
| `src/components/SharePage.tsx` | 6, 7 | The address; the counting sentence |
| `src/components/FlagBar.tsx`, `DataFreshness.tsx` | 2, 7 | The interval, the station label, the NBM rows |
| `src/components/RadarPanel.tsx`, `SunPanel.tsx`, `common/HourlyChart.tsx`, `format.ts`, `DailyForecastPanel.tsx` | 1, 2 | Values through `SITE` only |
| `src/components/CanopyRiskPanel.tsx`, `PilotLinksPanel.tsx`, `PrecipPanel.tsx`, `HourlyForecastPanel.tsx`, `HourlyKey.tsx`, `common/Panel.tsx`, `common/SourceLinks.tsx`, `common/FallbackSources.tsx` | none | Import a config module for sources or citations; hold nothing of LSPC's |
| `src/components/common/ForecastHourNav.tsx`, `common/NumberField.tsx` | none | Comments (Central time; the club's sign) |
| `src/config/share.ts`, `shareQrRows.ts` | 6 | The address's tag and its code |
| `src/api/openMeteo.ts`, `src/api/fixtures/openMeteo.ts`, `src/api/fixtures/openMeteoDaily.ts` | 1, 2 | The zone through `SITE`; the fixture's ground |
| `src/domain/wingLoading.ts` | 7 | One model's types |
| `src/domain/modelCompare.ts`, `citationAnswers.ts` | 3, 7 | Import the config |
| `src/domain/disclaimerSeen.ts` | 6 | The wording's date |
| `src/domain/skyDays.ts`, `localClock.ts`, `chartSupplement.ts`, `forecastHour.ts`, `spot.ts`, `windsAloft.ts`, `runAge.ts`, `runSplit.ts`, `paritySvg.ts` | none or 7 | Comments |
| `src/hooks/useWindsHour.ts` | none | Comment |

## Not walked, and assumed

- **Not walked for site-specific lines:** `README.md`, `CLAUDE.md`, `.agents/project-profile.md`, `.claude/settings.json`, everything under `docs/` and `data/` beyond their counts. The trial layout's files (`TrialLayout.tsx`, `FlagBar.tsx`, `PlaceBar.tsx`, `MoreMenu.tsx`, `places.ts`; `trialNav.ts` by search only) were read for per-DZ text, which the plan had left to do; they hold none beyond what is listed (the interval in `FlagBar.tsx:41`, the Canopy line in `MoreMenu.tsx:26`), and the closed flag bar's notes (`FlagBar.tsx:60-79`) would need the plan's blank-config lines added to them. The research modules were read by their hits, not in full.
- **Not run:** nothing was rendered under another config, so every "under SDAZ" and "under a blank config" cell is a reading of the code. `npm test` was not run; the tests were searched, and read where a search named a line, not executed.
- **Assumed:** that a blank config still has a place and a station; that lane A's config keeps the shape the contract's rows describe; that SDAZ's page would be served from the same account's `github.io` origin as LSPC's (the storage and relay-origin findings rest on it); that KP08's distance is the survey's.
- **Not checked, with what would settle it:** that the radar image's georeferencing holds at KIWA's latitude (register one KIWA image against county lines, as `site.ts:160-163` describes); that usairnet has a page for KP08 (open `state=AZ&sta=KP08`); that the Chart Supplement search opens an entry for `ident=KP08` (the daily link check's own request); which name is right for KPMV on the ceiling page (the FAA's or NWS's station record).
