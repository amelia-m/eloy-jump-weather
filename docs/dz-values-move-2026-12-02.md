# The first move: the place, the stations and the links read the config (2026-12-02)

Lane D of `docs/dz-build-brief-2026-12-02.md`, round two: scope rows 1 and 2 of `docs/task-contract-dz-config.md` as values, row 5's links, and the two addresses of row 6. Written by an agent (Claude Code). Nothing here was fetched from any host: every page was rendered on the fixtures.

**Corrected 2026-12-02 by the second fix pass (lane F), after three reviews of this move; the text below is as it was written.** `docs/reviews/2026-12-02-lane-d-fixes.md` has every finding and what was done. What no longer holds here:

- **Figures.** The script without the plugin was 509.89 kB when a reviewer built it, not 509.12; the diff touched 35 files under `src/` and four scripts, not 34 and three, counting the two page-text files.
- **"Not on any page ... the committed QR rows", and "page views are counted on no host".** True only of a config with no address. With one, the Share page drew LSPC's code over it and its readers were counted into LSPC's counter. Now the code is drawn only for the address it was made for, the count address is the config's own, and nothing is counted where it names none.
- **"False, not merely LSPC's".** The three places, and two more the reviews found (the winds-method page's "published elevation ... a few feet", the Radar card's "was measured"), no longer print LSPC's figures or measurements beside another station's name: each reads the config or says the page holds none.
- **"Until then no build but LSPC's should be shown to anyone."** A build for any other config is now refused unless `DZ_PREVIEW=1`, and with it every page says in a line at its head that it is a preview.
- **The table "What a missing part shows".** The Share page's row has a third case (an address the committed code was not made for: the address is printed, no code is drawn, and the page says none has been made); a write-up's link is plain words where it has no address, not an anchor without one; a station one feed serves names that feed alone on a failure too.
- **Open items.** Closed: 3 (the GPS point's attribution is the config's own), 5 (the club citation has no address and is drawn as words), 6 but for the "issues none" clause and the Chart Supplement's "nearest public airport", which are said on LSPC's build only, 7 as a comment (both feeds are asked at once, so there is no order to read), and the count address of 10. Still open: 1, 2, 4, 8, 9, and the relay, the base path and the storage keys of 10.
- **The page comparison.** `compare` printed unchanged lines for two edits far apart in a long file, and passed a set that had crashed; both are fixed, and the script's header lists what it cannot see.

## What moved

`src/config/site.ts` and `src/config/dzLinks.ts` hold no value of any drop zone. Each export is built from `DZ` (`src/config/dz`), by a function a test can hand any config.

| Export | From the config's | Built by |
|---|---|---|
| `SITE.dz` (name, `icao`, lat, lon, elevation) | `site.name`, `site.airport.id`, `site.referencePoint` | `siteFrom` |
| `SITE.dz.town`, `fieldUse`, `isLandingArea` (new) | `site.town`, `site.airport.use`, whether `site.landingAreas` is absent | `siteFrom` |
| `SITE.gpsPin` | `site.gpsPoint` | `siteFrom` |
| `SITE.metarStation`, with `nwsId` (new) | `stations.reporting`, its `feeds` and `reportInterval` | `siteFrom` |
| `SITE.tafStations`, `SITE.radarSite`, `SITE.timeZone` | `stations.taf.stations`, `stations.radar`, `site.timeZone` | `siteFrom` |
| `NEARBY_METAR_STATIONS`, `NEARBY_METAR_NETWORK` | `stations.nearby` | `nearbyStationsFrom` |
| `DZ_LINKS` | `links` (label, address and description only) | `dzLinksFrom` |
| `SITE_URL`, `REPO_URL`, `repoDoc` | `page.url`, `page.repoUrl` | read directly |

Derived as before, now from those: `METAR_STATION_OFFSET`, `DZ_ON_RADAR_IMAGE`, `offsetFromDz`, `PAGE_COUNT_HOST`, `SHARE_QR_URL`. Two typed values became config reads on the way: the header's town (`App.tsx`) and "private-use" in the Chart Supplement link's note (`sources.ts`). The history the comments of both files held (who gave each point, how the interval was measured, how each link was read) is in the `source`, `date` and `note` fields of `src/config/dz/lspc.json`.

The shape of the config (`src/config/dz/shape.ts`) was not changed.

## What a missing part shows

The config makes more parts optional than the three the walk named, and each was read unguarded. "Plan" is `docs/dz-template-plan.md`, "What a blank config shows". Where the plan gives no wording the rule used was the contract's ("a value nobody has given prints as not set"): a clause or link that is only that value is not drawn, and a card that depends on it stays and says in one line that none is set. Each of those is this lane's choice and a question for the maintainer.

| Left out of the config | What the page shows | Whose wording |
|---|---|---|
| The field's identifier (`site.airport`) | The header prints the name alone. The Sectional card's subtitle ends at "FAA VFR sectional". The Chart Supplement link opens the reporting station's entry with the note "The entry for KP08, where this page's observations are from." A public field with an identifier gets its own entry, "The entry for NAME (ID)." | Plan for the header; this lane's for the rest |
| The town | The header leaves it out | This lane's |
| The GPS point | No cross. The image is centred on the reference point and the line goes through it. Where that point is the landing area: the ring stays, the offset box reads "Offset from the landing area", and the key says "Orange ring: the landing area, the one point this page holds for the drop zone; the line is drawn through it. This page holds no GPS point for a jump run." | Plan |
| The GPS point, in a config that lists landing areas apart from the reference point (Skydive Arizona's) | No cross and no ring. "Offset from this page's reference point". The key: "The line is drawn through the centre of the image: this page's reference point, where its forecasts are read, which is not a landing area. The landing areas are not drawn. This page holds no GPS point for a jump run." | This lane's: the plan has no row for landing areas apart from the point |
| The measured report interval | No "overdue" line anywhere. Data health, the flag list and the trial's closed flag bar each say "How often this station usually reports is not known here, so this page cannot say when a report is overdue." A report's age still prints | Plan (its sentence; the plan names Data health, and its note on the trial asks the closed bar to carry such lines) |
| One of the two feeds | Only the feed the station has is asked and named on the "Data:" lines. Data health's chip names that feed alone and is never amber for want of the other | This lane's |
| The TAF chain | The card stays: "No TAF station is set for this drop zone." No TAF is fetched and Data health has no TAF row | This lane's |
| The radar | The card stays: "No radar site is set for this drop zone." No image is asked for | This lane's |
| The nearby stations | The card stays: "No nearby stations are set for this drop zone." No request to IEM, and no "Nearby METARs" link on the Pilots links | This lane's |
| The links | No "At the DZ" card (as before the move) | As it was |
| The site's address (`page.url`) | The Share page says "This site's address is not set, so there is no code or link to share." and draws no code. Share is off the list of pages and off the foot of each page. Page views are counted on no host | This lane's; the plan asks for "the instance's own address, from where it is served", which is a later move |
| The repository (`page.repoUrl`) | "Source on GitHub" is off the list of pages. The citations page offers copying and says "This site's repository is not set, so the answers cannot be sent as an issue". A write-up's link keeps its words and has no address | This lane's |

Not covered by a test, since no effect runs under Vitest's node environment: that the fetch hook skips the TAF request for an empty chain (`useWeatherData.ts`). It was seen in the browser render of the blank build: Data health has no TAF row and no error.

## The page comparison

`scripts/pageText.ts` is the saved before-and-after comparison the contract's acceptance 1 asks of every move.

```
BASE_PATH=/ VITE_USE_FIXTURES=true npm run build
PLAYWRIGHT_MODULE=/opt/node22/lib/node_modules/playwright/index.mjs \
CHROMIUM_PATH=$(find /opt/pw-browsers/chromium-* -maxdepth 3 -type f -name chrome | head -1) \
npx tsx scripts/pageText.ts save <folder>
npx tsx scripts/pageText.ts compare <folder before> <folder after>
```

`save` serves `dist/` (or `PAGE_TEXT_DIST`) from a local port and opens 18 pages at 1280 and 390 px with the clock fixed at 2026-10-31T20:00Z: the three tabs, About, Citations, Share, Parity, Wind errors, Winds method, the trial layout's seven pages, the ceiling-error page and the talk. For each it writes the tab's title, the text with every fold opened, the text drawn in charts, each link's address, each image's address, each spoken label and each box's value, and beside it the page's markup. Other hosts' images are answered with a blank one and any other request to another host is refused, so a run asks no service for anything. `compare` exits 0 only when every file is in both sets and the same, 1 with each page and line that differs, 2 on an empty set. The comparison itself is `src/domain/pageText.ts`.

What it does not see, to check by other means: browser-storage keys, the `<meta>` tags of the built `index.html`, files in `dist/` that no page loads, a card's state after a tap, and the 320 px width.

- **Unchanged for LSPC.** The set saved from the starting commit (`3376878`) and the set saved after the move are the same: 72 files in both, text and markup. Two saves of one build were the same as each other first.
- **It can fail.** With the reporting station's latitude moved by 0.01 in `lspc.json`, `compare` exited 1 and named 48 files, for example `jumpers@390.txt` line 17, "about 11 mi ENE" against "about 12 mi ENE".
- **Outside what it sees.** Every file of the two builds outside `assets/` is byte-identical except `index.html` and its copy under `beta/`, which differ only in the script's file name.

## What the other two builds still show that is LSPC's

`DZ_CONFIG=sdaz` and `DZ_CONFIG=blank` both build and every page renders with no script error. Most of each page is still LSPC's: rows 3, 4, 6 and 7 have not moved and the fixtures are one Nebraska station's. The blank config's own place is LSPC's point and KPMV by design, so "KPMV" on its pages is its own station.

**False, not merely LSPC's, on the Arizona build.** Three places print LSPC's figures under the config's station, because the figures are typed constants and the station beside them is now read from the config:

- Ceiling & sky, behind "Stats for nerds": LSPC's six months of cloud cover "compared with KP08 ... KP08 is about 13 mi away". They were measured against KPMV (`cloudComparison.ts`, row 7).
- `#wind-errors`: "The reports are KP08, ~13 mi NE of the drop zone" above charts of KPMV's reports.
- `#parity`: "usairnet's times are for KP08" on the two sun rows.

Each goes when row 7 gates the comparison and the research pages on the config. Until then no build but LSPC's should be shown to anyone.

**On every page of both builds:** the tab's title and description ("LSPC Weather", NE69; `index.html`), and the heading "LSPC Weather" on the dashboard's pages.

| Page | Still LSPC's |
|---|---|
| Jumpers, and the trial's Now, Aloft, Sky and Outlook, which hold the same cards | The "LSPC waiver" button and its tiers. The banner's "USPA, LSPC" and "the club wind tiers are transcribed from an undated photo". "No student rig at LSPC carries a round reserve" on the flag and the Surface wind card. The forecast-gust note "set against KPMV's reports" (its link has no address). "(LSPC's usual max)" on Winds aloft, and exit options to 13,000 ft opening on 10,000. "LSPC's Cessna 182s typically fly jump run at about 75 to 80 kt" and the box opening on 75 kt. "the LSPC waiver's posted tier" in Settings. The NBM rows "for KPMV". "usairnet KPMV page" and "usairnet · KPMV", linking `state=NE` with the config's station. The footer's page list ("How far the wind forecasts were from KPMV") |
| Pilots, and the trial's Pilots | "the club waiver" in the list's note. "KPMV issues none. Regional guidance, not field-specific to NE69." on the TAF card. "C-182 climb performance". "NOTAMs for KPMV". "IEM observations · Nebraska ASOS", linking `NE_ASOS` |
| Canopy, and the trial's Canopy | The whole Wing loading card: one maker's chart, the club's four sizes, a 32 lb rig |
| About, and the trial's More | Two page-list entries naming KPMV, the talk, and the paragraph on who makes the site. The Arizona build lists its own ten links here |
| Citations | A1, A5, A7, A8, A12 and A13 as written for LSPC ("Brown's Airport is at 1,182 ft MSL", "KPMV's own 1,204 ft", "12 miles"), the four tiers in the preamble, and the reading log's entries for the club's sign and the canopy chart. The club citation's link is empty without a repository (below) |
| Share | Nothing in the body |
| Parity, Wind errors | The whole of each: LSPC's research, at an address any build answers |
| Winds method | "Against KPMV's measured wind over 369 hours" and the sentence on the club's pin |
| Ceiling errors, the talk | The whole of each: static files under `public/`, copied into every build, as is the photo of the club's sign |

From the fixtures, not the code: KPMV's raw report under the config's station name, "KPMV NBH 19Z" on Data health, NBM rows with no relay in the config, a model ground of 1,181 ft beside Arizona's 1,508 ft field, and "no report" for both Arizona stations on Nearby METARs.

Not on any page, and unmoved: the twelve `lspc:` storage keys, LSPC's count endpoint in the build's policy, LSPC's relay address (a live Arizona build would ask it for KPMV's bulletins), the build's default base path, and the committed QR rows.

## Where the walk was wrong once the code ran

`docs/dz-config-walk.md` read the code and ran nothing, and had not read the config's types.

1. **More than three fields had no blank.** Beside `gpsPin`, `reportIntervalMin` and `icao`, the config makes optional the radar, the nearby list and its network, each of the station's two feeds, the town, and both addresses. `new URL(SITE_URL)` ran as two modules loaded (`pageCount.ts`, `SharePage.tsx`) and would have thrown on any page.
2. **"A move that keeps those exports' shape touches one file."** The shape cannot be kept: the optional parts change the types, so the move reached 34 files under `src/`, three scripts and `vite.config.ts`, and six test files needed a presence assertion (`SITE.gpsPin!`).
3. **"No branch is added, so LSPC's pages are the whole proof."** Each optional part is a branch LSPC's config never takes. Each has a test under another config (`tests/dzValuesBlank.test.ts`, `tests/dzValuesSdaz.test.ts`, `tests/dzSite.test.ts`).
4. **The TAF fixture is not parsed as the config's first station.** The Arizona fixture build shows the TAF as unavailable ("No current TAF for KIWA/KPHX/KSDL") and an error on Data health's TAF row, not Offutt's text under KIWA's name.
5. **The cloud comparison does not go away under Arizona's config.** The walk's cell says "no comparison (row 7)". Until row 7 moves it prints LSPC's figures under KP08's name (above).
6. **The fourth unguarded read of the TAF chain** is the fetch hook, which with an empty chain would have marked a TAF error on every refresh.
7. **Not run under a zone with no daylight saving:** now run. The Arizona build's pages print their times in `America/Phoenix` (a report at 19:55Z reads "12:55 PM").

What the walk said that held: KP08 at 13 mi NE on four cards, the radar worked the same way for KIWA (the ring is drawn; the georeferencing is still not measured at that latitude), the raw report keeping the fixture's station, and "no report" rows on Nearby METARs.

## Found on the way

- **The config's checking code shipped in the site's script once a card read the config.** The fixture build's script went from 481.88 kB to 509.12 kB, past Vite's 500 kB warning: about 7 kB of it LSPC's config and 21 kB the field descriptions of `src/config/dz/shape.ts`, which is built by calls as the module loads, so the bundler kept it. `vite.config.ts` now tells the bundler that module does nothing else (`dzShapeUnusedPlugin`), and the script is 491.49 kB (490.89 for Arizona's config, 485.38 for the blank one). `grep -c 'a misspelling' dist/assets/*.js` gives 0 when the description is out. Nothing holds this automatically: no test builds the site.
- **A built script holds only its own config's values.** Neither of the other two builds' scripts holds "Weeping Water" or the club's site, which the starting commit's script did whatever the config.
- **Four links that left `DATA_SOURCES` stay under its tests.** The observation's two feeds, the nearest TAF station's page and the radar are lists and optional values of their own now (`OBSERVATION_SOURCES`, `AWC_TAF_PRIMARY`, `RADAR_SOURCE`), and `tests/sources.test.ts` holds LSPC's four to the same two rules as before.

## Open, for the maintainer or a later move

1. **The wording of each "not set" line** in the table above marked as this lane's, and whether the TAF, Radar and Nearby METARs cards should stay and say so or leave the page.
2. **The jump-run image for a drop zone with several landing areas.** They are not drawn, and the key says so. Where the pins go, and where a restricted area's rule is printed in view, is the walk's question before its step 7.
3. **The jump-run image's attribution is still typed** ("as the maintainer believes it (2026-11-24; not confirmed against a pilot's GPS)"), so another drop zone's GPS point would print under it. No config but LSPC's has one.
4. **A report interval's caveat is not printed.** Arizona's 20 minutes carries "Measured over two days, where the template plan asks for thirty", and the overdue line would state the 20 minutes without it.
5. **The club citation's link is an empty address** on a build whose config names no repository (`thresholds.ts`, `CITATIONS.lspcWaiver`): a stopgap until row 4 moves, when a drop zone without posted tiers has no such citation.
6. **Typed copies of row 2's values are still typed** (the walk's step 3): "KPMV issues none" and "NE69" on the TAF card, the crash screen's link to Offutt's TAF, "Nebraska ASOS" and `NE_ASOS`, `state=NE`, "usairnet · KPMV", "NOTAMs for KPMV", and "Plattsmouth" in the Chart Supplement note for a private-use field.
7. **The order of a station's feeds is not read.** IEM is asked first and wins a tie whatever order the config lists them in.
8. **The points request is cut to four decimals** (`pointsUrl`, `src/api/nws.ts`), since api.weather.gov redirects a longer point. Not seen live: the forecast is still asked of Open-Meteo at the config's full point.
9. **`scripts/liveSite.ts` was not run** against the fixture builds of the other two configs. Its page list and counts are LSPC's.
10. **The relay, the count endpoint, the base path and the storage keys are still LSPC's** on every build (rows 6 and 7).
