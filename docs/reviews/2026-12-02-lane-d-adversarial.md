# Lane D (round two), adversarial review (2026-12-02)

Reviewed: `git diff 3376878..0c9fd72` (60 files), in the worktree `review2-adversarial` (HEAD `36dbc6d`, which adds documents only). Written by an agent (Claude Code). Nothing was fetched from any host: every page was rendered on fixtures with other hosts refused. Scratch work, the saved page sets, the hostile configs and each run's log are in `review2-adversarial-scratch/`.

Counts: 4 findings of a wrong result or a broken rule, 11 of a weak test or an unsupported claim, 4 minor. Every finding was run unless it says "read only".

How the runs are named below. **Configs:** `h1.json` to `h4.json` in `review2-adversarial-scratch/cfg/`, each valid under the shape's check, each built with `DZ_CONFIG=<path> BASE_PATH=/ VITE_USE_FIXTURES=true vite build` and saved with `scripts/pageText.ts save`. **Built-site edits (m01 to m21):** a copy of the LSPC fixture build with one string replaced in its script, stylesheet or `index.html`, saved and compared with the unedited set (`mut.sh`). **Source mutations:** one file changed from a backup, the whole suite run, the file restored and compared with the backup (`srcmut.sh`); "survived" means all 1,816 tests passed.

## Wrong result, or a rule broken

### 1. A build whose config has its own address draws LSPC's QR code and says it opens the other site

- **Where:** `src/components/SharePage.tsx` (the guard at line 30 covers only a missing address; the code and its label are at 49 to 85), `src/config/share.ts:16`, `src/config/shareQrRows.ts`.
- **Shown by:** `h2.json`, which gives `page.url` `https://example.org/h2-weather/`. The build completes. The Share page prints that address and the label "QR code: scanning it opens this dashboard at https://example.org/h2-weather/", and the path it draws is byte for byte the one on LSPC's page (same md5 of the `<path d>` in both saved markups). `qrcheck.ts` made the code again for both addresses with the repository's own `qrRows`: the committed rows equal the code for `https://amelia-m.github.io/lspc-weather/?ref=qr` and not the one for the config's address.
- **Why it matters:** the move's own comment in `SharePage.tsx` gives the harm ("it would send that drop zone's jumpers to this one's limits") and then guards only the case of no address. `site.ts` says of `SITE_URL` that an instance "must never print another's". The test that makes the code again (`tests/sharePage.test.ts`) runs only under LSPC's config, and a build runs no test. The document's "Not on any page ... the committed QR rows" is true only of the three shipped configs, none of which has an address but LSPC's.
- **Smallest fix:** keep the address the rows encode beside them in `shareQrRows.ts`, and have the page draw the code only when it equals `SHARE_QR_URL`, saying otherwise that no code has been made for this address.

### 2. A build whose config has its own address counts its readers into LSPC's page counter

- **Where:** `src/config/pageCount.ts:29` (`PAGE_COUNT_HOST` from the config) beside line 21 (`PAGE_COUNT_ENDPOINT`, still typed), and the typed `img-src` in `vite.config.ts:29`.
- **Shown by:** `DZ_CONFIG=cfg/h2.json npx tsx countcheck.ts` printed count host `example.org`, endpoint `https://amelia-m.goatcounter.com/count`, and `countSkipReason` for a reader on that host: `null` (counted). At the starting commit the counted host was a constant, so no other host could count.
- **Why it matters:** the guard's purpose, in the comment still above it, is that a copy deployed elsewhere "would otherwise count into the maintainer's account". After the move, any config that sets `page.url` (which it must, to have a Share page) sends each of its readers' views there. The document lists the endpoint as "unmoved" and says views are counted on no host without an address; it does not say what happens with one. Mutation M16 (the host typed back to LSPC's whenever an address is set) survived, so no test holds either side.
- **Smallest fix:** count only when the config names the endpoint (`extras.pageCount.endpoint`), and until that row moves keep the host null for any config whose address is not LSPC's.

### 3. Another drop zone's GPS point is printed under LSPC's attribution, and with landing areas apart the key stops saying they are not drawn

- **Where:** `src/components/JumpRunMap.tsx:246` to 250 (the caption with a GPS point), 213 (the ring), and the comment at 97 to 105.
- **Shown by:** `h1.json` (a GPS point sourced "the chief pilot of Hostile One", dated 2027-03-04, with two landing areas apart from the reference point) and `h2.json` (a GPS point from "Hostile Two's manifest board", 2027-01-02). Both pages print "Blue cross: the drop zone's GPS point, as the maintainer believes it (2026-11-24; not confirmed against a pilot's GPS)." On `h1` no ring is drawn and the whole key is that sentence and the ticks: nothing says the landing areas are not drawn, which the no-GPS-point branch does say.
- **Why it matters:** a drop zone's fact printed with another person's name, date and caveat is the opposite of "dated and attributed", and the config holds the right three fields beside the point. The document's open item 3 admits the typed attribution and adds "No config but LSPC's has one", which is why nothing shows it. The missing "not drawn" line is not admitted anywhere, and the component's own comment says the key says it. Mutation K3 (the with-GPS caption claiming "Orange ring: the landing area." where none is drawn) survived.
- **Smallest fix:** build the caption's attribution from `gpsPoint.source`, `date` and `caveat` (carried through `siteFrom`), and add the "landing areas are not drawn" sentence to the with-GPS branch when `isLandingArea` is false.

### 4. The Radar card shows a radar's loop with no ring and no word that the drop zone is outside the image

- **Where:** `src/components/RadarPanel.tsx:63` to 98; `DZ_ON_RADAR_IMAGE` in `src/config/site.ts:215`.
- **Shown by:** `h4.json` (LSPC's point with the radar at North Platte). The card reads "KLNX · ~243 mi WNW", the loop, and "Tap the image for the interactive radar". No ring, no key, no fold (0 `radar-dz` in the markup).
- **Why it matters:** a reader looks at a loop that does not contain the drop zone and sees no echo where they expect the field: silence that reads as an all-clear. The path existed before the move and could not be reached while the radar was a constant; the check accepts any radar. On the Arizona build the ring is drawn and its fold says the georeferencing "was measured against county boundaries", which was done for three radars near 41 N and, by the document's own words, "is still not measured at that latitude" (read only: the card's wording against `site.ts:181`).
- **Smallest fix:** where `DZ_ON_RADAR_IMAGE` is null and a radar is set, print in view that the drop zone is outside this image; and say in the fold which radars the measurement was made on.

## Weak test, or a claim the code or a run does not bear out

### 5. Five "pure" domain modules now read a file from disk as they load, by an environment variable and the working folder

- **Where:** `src/domain/advisories.ts:16`, `modelCompare.ts:1`, `paritySummary.ts:19`, `sourceProvenance.ts:2`, `windErrors.ts:30` import `src/config/site.ts`, which since the move loads `src/config/dz/index.ts:98` (`readDzConfigFile()` under Node).
- **Shown by:** no import line under `src/domain/` was added (checked against the starting commit). But `npx tsx cwdcheck.ts` from another folder, importing `sourceProvenance`, throws `DzConfigError ... cannot be read (ENOENT ...)`; the same import of the starting commit's files works. With `DZ_CONFIG=sdaz` in the shell, `npx vitest run` fails 110 tests (101 for `blank`).
- **Why it matters:** "no I/O" held for these modules only because their config was constants. Now what `evaluateAdvisories` and the parity and wind-error summaries return depends on a variable in the shell, and the 23 scripts that import `SITE` or one of these modules (the weekly data refresh among them) would run for another station if one were set in the shell (read only: none was run that way). The four gates can only be run for LSPC.
- **Smallest fix:** pass the site into those five modules as an argument (three read one or two fields), and have the Vitest config clear `DZ_CONFIG`.

### 6. The page comparison does not compare which other hosts a page asked

- **Where:** `scripts/pageText.ts:152` (`readSet` skips files that begin with an underscore) and its header ("`_other-hosts.txt` lists what was asked for").
- **Shown by:** m17b, a line added to the built script that asks LSPC's relay for a bulletin. `_other-hosts.txt` gained "Jumpers: lspc-taf-relay.amelia-m.workers.dev (refused)" and `compare` exited 0, "the same". A first try with a host outside the build's policy (m17) never reached the list at all: the page's own Content-Security-Policy stopped it first.
- **Smallest fix:** compare `_other-hosts.txt` as a page, and say in the header that a request the policy blocks is not listed.

### 7. What else the page comparison misses, beyond the five things its header names

The header names storage keys, `<meta>` tags, unloaded files, states after a tap and 320 px. Each line below was run; `compare` exited 0 on every one.

| Change a reader would notice | Run | Why it is missed |
|---|---|---|
| The caution colour changed from red to green | m04 | The stylesheet is not saved; the class is unchanged |
| The whole flag list made invisible (`opacity:0; height:0`) | m15 | `innerText` still returns it |
| Two cards swapped on screen (`order`) | m18b | Text and markup are in source order |
| The flag list, the "cannot show" line and the "Observed at" line hidden under 330 px | m19 | 320 px (declared) |
| The trial's flag bar closed on Now, where the rule says open | m06 | The script opens every fold before reading, so whether a fold starts open is never recorded |
| The overdue line's wording, and the Licensed profile's "no published limit" | m10 | Neither shows in the default state of the one fixture; six strings checked were in the script and in no saved file ("has not arrived", "Read in full", "Radar image unavailable", "Too long for a GitHub link", "your own limits", "no published limit") |
| The night flag and its wording | clock moved to 04:45Z | One fixed clock in daylight; the night text exists only then |
| The TAF stations' product codes | m12 | Read only by a fetch the fixture build never makes; the same goes for every address a live build asks |
| The `<meta>` description, the storage prefix | m07b, m08 | Declared |

Also not covered: the six pages behind the dashboard when opened under `beta/`, the crash screen, the banner's one-line form after "Got it" (which prints the station and its distance from the config), and an unknown hash. A saved set records nothing about the build it came from, so two saves of a `dist/` that was not rebuilt compare "the same". And the report degrades on markup: three small edits to one page (the K14 run below) were reported as "jumpers@1280.dom.txt: 4472 lines differ" with forty unchanged lines printed, because two edits far apart in a 4,500-line file pass `ALIGN_LIMIT` (`src/domain/pageText.ts:71`).

Caught, for the record: a link's address (m01), an `aria-label` (m02), an image's description (m03), a `title` attribute (m05b), the tab's title (m07a), text inside a closed fold (m20), a standing caveat hidden with `hidden` (m21), the config's time zone (m09), and the document's own proof (below).

**Smallest fix:** save each fold's starting state and the computed colour and visibility of a named list of warning elements; add a night clock and one tapped state per tab to the default run; write the script's file name and `DZ_CONFIG` into the set.

### 8. "It was seen in the browser" does not show that the fetch hook skips the TAF

- **Where:** `docs/dz-values-move-2026-12-02.md`, the paragraph after the table; `src/hooks/useWeatherData.ts:215` and 278.
- **Shown by:** mutation H1 (`tafFetched = true`) survived the suite, as the document expects. But the blank fixture build made with H1 applied reads the same as the unmutated one in every line but the one finding 9 is about: no TAF row, no error. The row is left off by `DataFreshness`, separately, so the render cannot tell a skipped request from one that fails on every refresh (with fixtures it throws on `stations[0].id`, is caught, and arms the quick retry).
- **Smallest fix:** move the choice into a function the hook calls (`tafRequest(stations)` returning nothing for an empty chain) and test that.

### 9. Nothing holds the one-feed station's Data health chip where it is wired

- **Where:** `src/App.tsx:293`, `src/hooks/useWeatherData.ts:163` to 168.
- **Shown by:** mutations H3 and H4 (the "both feeds" flag passed as `true`) each survived. The blank build with H4 reads "METAR (KPMV) FALLBACK NWS · IEM had no report" (the chip's class goes from `primary` to `fallback`) on a station that has no IEM feed: the reading the document says can never show ("never amber for want of the other"). The function is tested; its two callers are not, and a static render has no report to describe.
- **Smallest fix:** export one `HAS_BOTH_FEEDS` from `site.ts`, used by both callers, and assert it in the blank test.

### 10. "No request to IEM" for a config with no nearby stations is held by nothing

- **Where:** `src/components/NearbyMetarsPanel.tsx:52` to 55.
- **Shown by:** mutation K6 (the poll asks `NE_ASOS` when no network is set) survived. With fixtures no request leaves either way, so the page comparison cannot see it.
- **Smallest fix:** take the network choice out of the effect into a tested function, as for finding 8.

### 11. No config and no test has a value that is present and not LSPC's for the GPS point, the address, the repository or a private field

- **Shown by:** findings 1 to 3, and three leaks that survived: M16 (above), M6 (the club citation's link falls back to LSPC's repository when none is set) and M7 (the same for the gust note's link). The Arizona and blank tests look for an LSPC word in seven places only ("Weeping Water" and "(NE69) ·" in the header, `KPMV.html`, "KOAX" in the Radar card, "Offutt" in the TAF card, "skydivelspc" and "burble" on About, "amelia-m" on Share).
- **What would catch it:** in the saved Arizona set, none of `amelia-m`, `skydivelspc`, `Weeping Water`, `KOAX`, `KOFF`, `KOMA`, `KLNK`, `KMLE`, `KAFK`, `40.87` or `America/Chicago` is on any page of the app (0 of 64 saved files each, the two research pages included), so a test that holds those moved values off every address of the Arizona build passes today and fails on M6 and M7. A fourth test config with every optional part present and none of it LSPC's would have shown findings 1 to 3.
- **Also declared but worth seeing:** `h3.json` (a private field `ZZ99`, station KFNL) prints "Plattsmouth (KFNL), the nearest public airport; ZZ99 is private-use and has no entry." The document's open item 6 lists the typed word; the page states a falsehood with it.

### 12. "Prints no value that is not there" is tested before any data arrives

- **Where:** `tests/dzValuesBlank.test.ts:25`, `tests/dzValuesSdaz.test.ts:25`, `tests/support/appAt.ts`.
- **Shown by:** mutation U1 put `${SITE.dz.icao}` and `${SITE.radarSite?.id}` into the Current conditions subtitle, which prints only with a report. One test failed: an LSPC wording pin in `tests/reportAge.test.ts`. Both "no undefined" tests passed.
- **In the authors' favour:** the saved browser text of all six builds (LSPC, Arizona, blank, h1, h2, h3), with data, holds no "undefined", "NaN", "null", "Invalid" or "[object" outside the talk page's embedded images.
- **Smallest fix:** render each card that needs data with the fixture snapshot in those two tests, or run `pageText.ts save` for the blank build in CI and search the set.

### 13. The plugin keeps the validator out only while nothing in the app imports anything that runs from `shape.ts`

- **Where:** `vite.config.ts:82` to 91.
- **Shown by:** four builds with one import added to `src/config/dzLinks.ts` and used: `withoutNotes` (510.05 kB), `DzConfigError` (509.94 kB), `optionalFieldsPresent` (510.30 kB), `readDzConfigFile` from the folder's index (510.75 kB). Each brought the field descriptions and the validator's messages back whole, against 491.49 kB. With the plugin taken off the list the suite passed and the build passed (509.89 kB, with Vite's size warning); only lint failed, on the now unused function, so a pattern that stopped matching (the file renamed) would pass all four gates.
- **What ships now:** the whole config, 6.4 kB for LSPC, including parts no page reads (`jumping`, `limits`, `facts`, `extras`) and every `source`: 18 for LSPC, three of them naming a file here (`scripts/reportCadence.ts`, `docs/nws-gust-archive.md`, `docs/cloud-cover-sources.md`); 28 for Arizona, one naming `docs/sdaz-handoff-2026-12-01.md` in this private repository and 15 naming the maintainer, with the `hazards` no page prints. No `note`, no other config's value and none of the check, as the document says. The brief gives the fix to lane E (item 8); this move is what made it live.
- **What would catch a regression:** a test that runs the build (or checks the object `vite.config.ts` hands to `define`) and holds the script free of "a misspelling", of `docs/` and `scripts/` paths, and under a size.

### 14. The four gates hold for LSPC's config only

- **Shown by:** finding 5's run: 110 failures with `DZ_CONFIG=sdaz`, 101 with `blank`. Acceptance 5 ("the four gates pass") is met for LSPC; for the other two builds only "the build completes" was shown, and `scripts/liveSite.ts` was not run on them (the document's open item 9).
- **Smallest fix:** as finding 5; and say in the document that the suite is LSPC's.

### 15. Figures and statements in the document that a run does not bear out

- "509.12 kB" without the plugin: 509.89 kB today.
- "34 files under `src/`, three scripts": the diff has 35 and 4, counting the two new page-text files.
- "Not on any page, and unmoved: ... the committed QR rows": on the Share page of any config with an address (finding 1).
- "Page views are counted on no host" is said only of no address; with one they are counted into LSPC's account (finding 2).
- "Data health's chip ... is never amber for want of the other": true of the function, held by no test where it is used (finding 9).
- `CLAUDE.md`'s new paragraph says `compare` "names each page and line that differs": the lines it prints can be forty unchanged ones (finding 7).

Borne out by a run: 72 files the same between the starting commit and the move (rebuilt from `git archive 3376878` in scratch); two saves of one build the same; the latitude proof, exactly (exit 1, 48 files, `jumpers@390.txt` line 17, "11 mi ENE" against "12 mi ENE"); the three script sizes (491.49, 490.89, 485.38 kB); every file outside `assets/` identical but for the script's name; twelve `lspc:` keys; 666 changes (274 and 392) and 23 values in `NOT_HELD`.

## Minor

### 16. Two live scripts put a value that is now optional into an address (read only, not run)

`scripts/surfaceWindCompare.live.ts:172` and `scripts/usairnetCompare.live.ts:86` build `station=${iemId}&network=${iemNetwork}`. TypeScript accepts `undefined` in a template, so the type change raised nothing; under a config with no IEM feed they would ask for `station=undefined`. Fix: stop with a message where the feed is absent, as `reportCadence.ts` now does for the interval.

### 17. With a repository set, every write-up link leads to LSPC's document paths in that repository

`h3.json` (`page.repoUrl` `https://github.com/example/h3`): 13 distinct links, among them the club citation, "LSPC Waivered Wind Limits -> https://github.com/example/h3/blob/main/docs/lspc-waivered-wind-limits.md", while LSPC's own config holds that citation's address. The document covers only the empty address. Fix: read the citation's address from `limits.windTiers.citation.url` when that row moves, and draw a research link only where the config lists the research page.

### 18. Comments that describe behaviour the code does not have

- `src/config/pageCount.ts:23` to 26: a copy deployed elsewhere no longer counts into the maintainer's account. It does (finding 2).
- `src/components/JumpRunMap.tsx:101` to 105: "the key says the landing areas are not drawn". Not with a GPS point (finding 3).
- `src/config/site.ts:266`: "must never print another's". The code it leads to draws another's (finding 1).
- `scripts/pageText.ts:33` to 35: "`_other-hosts.txt` lists what was asked for". Not a request the policy blocks, and the list is not compared (finding 6).
- `src/config/sources.ts:39` ("in the order they are read") beside the shape's "in the order they are preferred": the config's order is not read (the document's open item 7 says so).

### 19. A reader's "Got it" would carry between two instances on one origin (a suspicion; read only)

`src/components/DashboardDisclaimer.tsx:8` stores `lspc:disclaimerSeen` as a wording date and a time, with no drop zone in it. The line it shortens to now prints the config's station and distance. Two instances under one host (two project pages of one account) share browser storage, so a tap on one would shorten the other's banner on a first visit. The document lists the storage keys as unmoved and does not name this consequence. Fix: when the prefix moves, key the record by it, and until then note it beside open item 10.

## House rules, on added lines

No em dash (bytes e2 80 94) on any added line. No hard-wrapped Markdown paragraph in the two documents or the `CLAUDE.md` paragraph. No private person's name, phone or email added; the only names are a public tool's author in a `note`, already named on the page, and account names inside addresses. Comments: see 18.

## Mutation tally

Source mutations, 24: 12 killed (S1 `isLandingArea`, S5 `repoDoc`, O1 feed order, O2 TAF link, O3 public field, O5 radar link, M2 Share without an address, M4 reference point named a landing area, M13 time zone typed, U1 by an LSPC pin, and two additions to LSPC's config, which the last test of `dzConfigLspc` caught as values that slipped). 12 survived: H1, H3, H4, K6, K3, M6, M7, M16 (findings 3, 8 to 11), and four that change LSPC's own "Data:" lines (K13 Data health's link, K14, K14b and K14c a card's or the flag list's sources). The last four are not held by any unit test; the page comparison caught three of them applied together (K13, K14, K14c), so they rest on someone running it.

Built-site edits, 19 that applied: 9 caught, 10 missed (finding 7's table and finding 6). One of the nine was caught by accident: a first try at moving a card with the stylesheet (m18) also changed which section the bar marked, and the cleaner swap (m18b) was missed. Two more did not count: m05 matched nothing, and m17 was stopped by the page's own policy.

## Attacked and found sound

- **LSPC's pages are unchanged**, beyond what the script sees. `states.mjs` rendered the starting commit's build and the current one in twelve states the script does not reach (Jumpers and Pilots at 320 px; Jumpers at a night clock; after "Got it"; Licensed with mph; the first waiver tier; As Schulze with 72 h and more altitudes; About and Share under `beta/`; Share entered with `?ref=qr` at 320 px; an unknown hash; the trial's Now with its folds as loaded), saving the text, the whole document with its `<head>`, the storage keys and values, and script errors. All 24 files are identical.
- **A live build asks the same addresses.** The two non-fixture scripts hold the same address templates (62 against 63; the one added is the club citation's link, now also in the config).
- **The config's time zone, not the browser's, sets the times.** The Arizona build saved with the browser left in Chicago time is the same as with it in Phoenix time (three pages, both widths).
- **`tests/dzConfigLspc.test.ts`.** Its counts are right, `NOT_HELD` is exactly what slips and each reason is true, a typed-back literal in `site.ts` fails it, and a part added to the config fails it.
- **`siteFrom`, `nearbyStationsFrom`, `dzLinksFrom`** against a default leaking in: the blank test's whole-object comparisons would fail on any of them.
- **The three "cannot tell when overdue" lines**, the "not set" cards, the Share page and the citations page under the blank config are each tested and each can fail.
- **`compare`'s exit status:** 0 the same, 1 different, 2 for a missing folder or an empty set; a page in one set only is a difference.
- **Purity of the two new modules:** `src/domain/pageText.ts` imports nothing.
- **The gates:** `npm test` 1,816 passed, lint 0, typecheck 0, build 0, on this tree.

## Not got to

- `scripts/liveSite.ts` against any of the fixture builds.
- Whether each new test was proven by breaking its code (I broke 24 things; the authors' own proofs are not recorded where I could check them).
- The live paths themselves: nothing was fetched, so the points request cut to four decimals, a one-feed station's real answers and the radar's georeferencing at Arizona's latitude are untested here.
- The static pages (`ceiling-errors`, `talk`) beyond their saved text, and the 320 px width for the five other configs.
- `docs/dz-config-shape.md`'s field list against the shape, and the round-one reviews under `docs/reviews/`.
- A line-by-line check of the document's long table of what is still LSPC's on each page: I checked the Jumpers, Pilots, About, Share, Citations and Winds method rows against the saved Arizona text and found nothing unlisted except the Radar fold's "was measured" (finding 4).

## Left in the worktree

`git status` is clean. Three kinds of ignored file were made by the commands the brief asked for and are still there: `dist/`, three `*.tsbuildinfo` files, and whatever Vite and TypeScript cache through the `node_modules` link. I did not delete them.
