# What was done with each finding of the three reviews of the first move (2026-12-02)

Written 2026-12-02 by an agent (Claude Code) working lane F of `docs/dz-build-brief-2026-12-02.md` on the branch `claude/dz-fixes-values`, cut from `claude/dz-round3` at `e35b114`. The three reviews are beside this file (`2026-12-02-lane-d-naive.md`, `-adversarial.md`, `-bugs.md`) and are not changed. Every finding in them has a row below, by its own number and title, with one of four marks:

- **fixed**: the commit, and the test that fails when the fix is taken out. A document fix has no test.
- **not a fault**: with the reason.
- **waits for row N**: it can only be fixed by moving one of the scope rows of `docs/task-contract-dz-config.md` that have not moved (3 exits and aircraft, 4 limits and dated facts, 6 wording, 7 what only LSPC has), which is not this lane. The build guard is what keeps it from a reader meanwhile.
- **left for the maintainer**: the question is in full under "Left for the maintainer", by its number.

Counts: 73 findings (31, 19 and 23). **Fixed 51, not a fault 5, waits for a row 8, left for the maintainer 9.** Where a finding has parts that went different ways, the mark is the main part's and the row says the rest. Nothing was fetched from any host: every render was on the fixtures.

The commits, on `claude/dz-fixes-values`:

| Commit | What |
|---|---|
| `bed3ff2` | The config's value apart from its loader; the build guard and the preview line; the QR code and the counter; the sentences; a station on the field; the links |
| `6e352b0` | The fourth test config and the tests that render it; the NBM's bulletins only for the relay's own station; an empty TAF chain |
| `45f3bf0` | `scripts/pageText.ts` and `src/domain/pageText.ts` |
| `7094f64` | Tests that hold LSPC's values marked as such; the suite under each config |
| `b4ea95c` | Five comments; the comparison scripts' feed addresses |
| `f0b0ea1` | The preview line on the pages under `public/` |
| `cf3035c` | Each card's "Data:" line; the hook's TAF request |
| `1287dc2` | A build stopped for its QR code prints its reason; two tests from the breaking pass |
| `c887dd4` | The radar's mark across the 180th meridian; a failed build's own error |
| `a5bd822` | The relay's host in a build's policy |
| `efc1333` | This file, and the documents brought up to date |
| the commit after it | This file's counts as run at the last commit |

Test files are under `tests/`: "Fourth" is `dzValuesFourth.test.ts`, "Sdaz" `dzValuesSdaz.test.ts`, "Blank" `dzValuesBlank.test.ts`, "Address" `dzValuesAddressOnly.test.ts`, "Words" `dzNoLspcWords.test.ts`, "Loader" `dzConfigLoader.test.ts`, "Bundle" `dzConfigBundle.test.ts`, "Pure" `dzPure.test.ts`, "Preview" `dzPreview.test.ts`, "Share" `shareCode.test.ts`, "Lines" `dataLines.test.ts`, "Page" `pageText.test.ts`, "Site" `dzSite.test.ts`.

## The brief's nine items, in a line each

1. **The guard and the preview line.** Built. A build, the dev server, `npm test` and a script for any config but LSPC's stop unless `DZ_PREVIEW=1`; with it every page is headed by one line. The refusal reads: "DZ_CONFIG names src/config/dz/sdaz.json, and only src/config/dz/lspc.json can be built yet: the wind limits, the dated facts, the wording and what only LSPC has are not yet read from a config, so a page built for another drop zone states LSPC’s limits and facts as that drop zone’s own. To build it as a preview, which says so in a line at the head of every page, set DZ_PREVIEW=1." The line reads: "This is a preview built for Skydive Arizona: its wind limits, dated facts and wording have not been entered yet, so parts of this page still describe another drop zone, the Lincoln Sport Parachute Club (LSPC)." Its wording is one constant (`previewLine`, `src/config/dz/preview.ts`), an agent's, and the maintainer's to change (question 1).
2. **Nothing of LSPC's for another address.** The Share page draws the committed code only for the address written beside the rows; a build that is not a preview stops when the two differ; the count address is the config's own and the policy allows no counter host where it names none. Further than the item asked: the relay is asked for the NBM's bulletins only where its station is the build's own, and the policy allows the relay's host only for a build that asks it.
3. **Sentences.** Each one the reviews named reads the config or is not drawn; the list is in the tables.
4. **A station on the field** is said to be "at the field", with no bearing and no "not from the field".
5. **Links.** No anchor without an address on any page of four configs; a trailing slash is taken off; another forge gets the plain address and no GitHub-shaped link.
6. **The domain layer.** No module under `src/domain/` reaches the loader, and Pure runs each one under plain Node to hold it. The suite runs for each config (counts below).
7. **The page-text script.** Each of the item's points, by a manual run where it is the script and by a test where it is a rule (below).
8. **Tests that can fail.** The fourth config; each of the twelve surviving changes caught; the search for LSPC's words on every page of three other configs.
9. **The validator's plugin.** Already held: with an app module using `optionalFieldsPresent`, `DzConfigError` or `readDzConfigFile`, or with the plugin taken off the list, Bundle's "holds none of the config's check" fails for each of the three configs it builds (run at the start of this lane, each restored from a backup). `withoutNotes`, the one runtime name `shape.ts` hands on from `published.ts`, brings none of the check, and Bundle passes with it used, as it should.

## The naive reader's review (31)

| # | Finding | Mark | What was done, or why not |
|---|---|---|---|
| A1 | The "LSPC waiver" button moves the flag to another club's limits on the Arizona page | waits for row 4 | The tiers and the button are the limits' move. Meanwhile such a build is refused without `DZ_PREVIEW=1` and headed by the preview line. The part that was a broken link is fixed: the club citation's source has no address on a build that is not LSPC's and is drawn as words, not as an anchor that opened the same page (`bed3ff2`; Fourth and Address, "leaves no words drawn as a link with nowhere to lead"). |
| A2 | "so it binds no student here" is said of Arizona | waits for row 4 | A dated fact of LSPC's, typed. Not drawn differently here: taking it off a preview would remove a caveat's context without the page saying what replaced it, and the fact's own move settles it. The guard and the preview line stand between it and a reader. |
| A3 | Nothing says Skydive Arizona has not endorsed the page | waits for row 6 | The banner's names, the tab's title and the heading are the wording's move. The preview line now names the drop zone the build is for on every page and says parts of it describe LSPC. Whether it should also say that drop zone has not endorsed the page is question 2. |
| A4 | Nebraska's cloud forecast sits in Arizona's sky table, named only by a station code | fixed | `6e352b0`: the NBM's bulletins are asked for only where the one station the relay serves them for is the build's reporting station (`NBM_IS_FETCHED`, `src/hooks/siteSources.ts`), with one list of fetched sources for the hook and Data health, so no row or card waits on them. Sdaz, "does not ask the relay for the NBM's bulletins, which are KPMV's, and Data health has no row for them". `a5bd822`: the policy allows the relay's host only for a build that asks it (Bundle, "allows the relay's host only where the build asks the relay for something"). The relay's address itself is still typed (row 7), and the walk's question 3 stands. |
| A5 | Figures measured in Nebraska are stated as measured at KP08 | fixed | `bed3ff2`: the cloud comparison is quoted only where the config holds one for the station the card reads, and the card says otherwise that the page holds none; `#wind-errors` and `#parity` name the build's station only where the config lists the page as its research. Sdaz, "quotes no cloud-cover comparison beside KP08's name, and says the page holds none" and "does not call the research pages' station its own". |
| A6 | Two more sentences of the same kind, not on the authors' list of false ones | fixed | `bed3ff2`: the winds-method page's sentence on the field's published elevation and the pin dropped for the club is said on LSPC's build alone, and elsewhere the paragraph says what the config holds (Sdaz, "says of the ground the winds table counts from only what the config holds"). The Radar card says in view, for a radar the mark was not measured on, that its place has not been checked there, and names the three it was (Sdaz, "says in view that the ring's place was not checked on this radar's image, and on which radars it was measured"). |
| A7 | The forecast-gust note reads as a property of the Eloy forecast | fixed | `bed3ff2`: the figures are printed only where the config holds the comparison for the card's station; elsewhere the fold says "This page holds no comparison of that gust with KP08's reports." Sdaz, "prints no forecast-gust figures, and says the page holds no comparison with KP08's reports". |
| A8 | The TAF card and the pilot links name a Nebraska station and field | fixed | `bed3ff2`: the TAF card, the NOTAM note and the nearby stations' credit read the config's station, field and network (`iemNetworkSource`, `src/config/usStates.ts`). Sdaz, "names Arizona's station and state where Nebraska's were typed"; Fourth, the block "the nearby stations, the pilot links and usairnet, in another state". "KPMV issues none" is the maintainer's knowledge of that station and is said on LSPC's build only: elsewhere the card says "this page reads no TAF for KP08". |
| A9 | The usairnet link mixes a Nebraska label with the Arizona station | fixed | `bed3ff2`: the label and the address are made from the station and its state (`usairnetSource`); no link where the station has no IEM network to say which state. Fourth, "links usairnet for its own station in its own state". Whether usairnet has a page for any station but KPMV was not opened: question 3. |
| A10 | Exit altitude and exit separation are worked for another drop zone's aircraft | waits for row 3 | The exit altitudes and the airspeed the box opens on. |
| A11 | "At the DZ, the drop zone's own pages" lists pages that are not the drop zone's, and a waiver link nobody opened | left for the maintainer | Question 4. The list is `sdaz.json`'s and the card's words are the code's; which gives way is hers. |
| A12 | Words drawn as links that lead nowhere | fixed | `bed3ff2`, `6e352b0`: `DocLink` draws a write-up's words as a link only where there is an address; a citation with no address is its words and its note; the reading log's entry too (a third empty anchor on `#citations`, which the review's list of two did not have and Fourth found). Fourth, Blank and Address each hold that no page has an anchor without an address. |
| A13 | The citations page asks an Arizona reviewer about LSPC, mixes in Arizona's figure, and gives nowhere to send the answers | waits for rows 4 and 6 | The claims are LSPC's as written. Fixed here: with no repository the page says it holds no address to send the answers to; with one that is not on GitHub it links the repository and offers no issue (`bed3ff2`; Fourth, "gets no GitHub-shaped link"). Who should receive them is question 5. |
| A14 | Cards that do not say whose equipment they describe | waits for rows 3 and 7 | The canopy card and the aircraft. |
| A15 | Words that read as advice or a verdict (older than this change) | left for the maintainer | Question 6. They are lspc-weather's, and LSPC's pages were not to change here. |
| B1 | "not set" does not say by whom, or what to use meanwhile | left for the maintainer | Question 7. The wording of each "not set" line was already hers to settle (`docs/open-questions.md`, the first move's item 1). |
| B2 | The one point given is drawn and named as "the landing area" | left for the maintainer | Question 8. |
| B3 | Several gaps are silent, so the preview does not show what could be filled in | left for the maintainer | Question 9. |
| B4 | The blank preview is full of LSPC's facts with nothing marking them as another place's | fixed | `bed3ff2`: the preview line, on every page. Fourth, "renders, prints no value that is not there, and is headed by the preview line", for each of sixteen addresses, and the same in Sdaz and Blank. Which lines are LSPC's it does not say: that goes as each row moves. |
| B5 | On fixtures, a filled-in config's TAF and nearby stations look broken | waits (no scope row) | The fixtures are one Nebraska station's, and another drop zone's are on the brief's list of what is not built. Nothing here changes it. |
| B6 | The Share page keeps a heading with nothing under it | fixed | `bed3ff2`: the card is titled "No address to share" where there is none. Share, "says the address is not set". |
| B7 | The "overdue" gap is the best-explained one | not a fault | The review says so. |
| C1 | Nothing read as new | not a fault | Borne out: LSPC's pages are the same at the end of this lane too (below). |
| C2 | Oddities a regular might notice, none of them from this change | left for the maintainer | Question 10, each of the five in full. |
| D1 | A comment says a link "is not drawn" where it is | fixed | `bed3ff2`: it is not drawn now, and the comment says how (`repoDoc`, `DocLink`). |
| D2 | Nothing in a component tells config-read text from typed text | fixed | `bed3ff2`: the typed copies of the stations' and the field's names the review lists now read the config (A8, A9, the crash screen's TAF link, the Chart Supplement note). What is left typed and is said on LSPC's build only reads one named constant, `TYPED_FACTS_ARE_OURS` (`src/config/site.ts`), so a search for it finds each. `LSPC_WORDS` and `STILL_TYPED` in Words are the list of what remains. |
| D3 | `isLandingArea` is decided by an absence | left for the maintainer | Question 8, with B2. |
| D4 | The "not set" branches are easy to find | not a fault | The review says so. |
| D5 | `site.ts` says it holds no drop zone's value, with one that was measured at three | fixed | `bed3ff2`: the comment says what the file does hold, the three radars are a named list (`RADAR_GEOREF_MEASURED_ON`), and the card reads it (A6). |
| D6 | The page comparison sees less of the other two builds than its page count suggests | fixed | `45f3bf0`: the script's header lists what it cannot see, the fixtures' one state among them. The states it cannot reach are still not reached. |
| D7 | Where the authors' doc and the pages agree, and where they part | fixed | The guard and the line (`bed3ff2`). `docs/dz-config-shape.md`, "What a missing part means", now opens by saying which lines are built and which a preview does not do yet; `docs/dz-values-move-2026-12-02.md` is headed by what no longer holds. Documents. |

## The adversarial review (19)

| # | Finding | Mark | What was done, or why not |
|---|---|---|---|
| 1 | A build whose config has its own address draws LSPC's QR code and says it opens the other site | fixed | `bed3ff2`: the rows carry the address they are the code of (`SHARE_QR_ROWS_FOR`), and the page draws them only where that is its own (`SHARE_CODE_IS_OURS`); otherwise it prints its address and says no code has been made. Fourth, "prints its own address, draws no code, and says none has been made"; Share, the block "a build whose address the rows were not made for". `1287dc2`: a build that is not a preview stops as its config is read, with the two addresses and the command; that one line of `vite.config.ts` is held by a run and not by a test (below). |
| 2 | A build whose config has its own address counts its readers into LSPC's page counter | fixed | `bed3ff2`: the count address is `extras.pageCount.endpoint` or nothing, the counted host is null without it, and the policy's `img-src` is made from it (`src/config/contentPolicy.ts`). Fourth, "are sent to the config's own count address from its own host, and never to LSPC's"; Address, "counts page views on no host, though it has a host of its own"; Bundle, "allows the count address its own config names, and no counter host where the config names none". |
| 3 | Another drop zone's GPS point is printed under LSPC's attribution, and with landing areas apart the key stops saying they are not drawn | fixed | `bed3ff2`: `SITE.gpsPin` carries the config's `source`, `date` and `caveat`, the key prints them, and it says the landing areas are not drawn with a GPS point as without. Fourth, both tests of "the jump-run image, with a GPS point and landing areas apart from the reference point". |
| 4 | The Radar card shows a radar's loop with no ring and no word that the drop zone is outside the image | fixed | `bed3ff2`: "The drop zone is outside this radar's image, so no ring marks it.", in view. Fourth, "draws no ring, and says in view that the drop zone is outside the image". The measurement's radars: A6. |
| 5 | Five "pure" domain modules now read a file from disk as they load | fixed | `bed3ff2`: `src/config/dz/index.ts` holds the config as a value handed to it and reads nothing; reading and choosing are `load.ts`, which no app module imports. Four of the five take what they used as an argument (a time zone, the first TAF station) or read it from a module that imports nothing; `advisories.ts` still reads the place (`SITE`) from a module that holds values and reads no file. Pure imports every module under `src/domain/` under plain Node and fails on any request for the file system; the review's own run (`sourceProvenance` from another folder) now loads. The review's second remedy, clearing `DZ_CONFIG` under Vitest, was not taken: the suite is run for each config instead. |
| 6 | The page comparison does not compare which other hosts a page asked | fixed | `45f3bf0`: `compare` reads `_other-hosts.txt` as a page, and the header says a request the page's own policy blocks is not listed. Page, "is a difference when it changes, though no page's text does"; by a run, a set with one host added to the file differs with exit 1. |
| 7 | What else the page comparison misses, beyond the five things its header names | fixed | `45f3bf0`: the header lists each (styles and colours, card order, fold state, night-only and narrow-only text, states after a tap, the head, storage, the pages under `beta/`). Changed: each `<details>` is recorded as loaded; the set records its build, config, clock and widths, and `compare` says when both sets are one build's; two edits far apart in a long file are aligned on shared lines (Page, "are reported as the edited lines and nothing else"). Not built: computed colour and visibility of warning elements, a tapped state per tab. Question 14. |
| 8 | "It was seen in the browser" does not show that the fetch hook skips the TAF | fixed | `cf3035c`: the choice is `fetchTafForChain`, which answers "not asked" for an empty chain without a request, and the hook has none of its own. Lines, "is not asked for, and the answer is \"not asked\", which is not \"no TAF\"". |
| 9 | Nothing holds the one-feed station's Data health chip where it is wired | fixed | `bed3ff2`: one `HAS_BOTH_FEEDS`, and the two callers go through `siteProvenance` and `siteObservationFeed` (`src/hooks/siteSources.ts`), which a test can call. Blank and Fourth, "names the one feed on Data health's chip, never amber for want of the other". |
| 10 | "No request to IEM" for a config with no nearby stations is held by nothing | fixed | `bed3ff2`: `nearbyNetworkToAsk`. Fourth, "asks no network where the config names no stations or no network". |
| 11 | No config and no test has a value that is present and not LSPC's for the GPS point, the address, the repository or a private field | fixed | `6e352b0`: `tests/fixtures/dz/fourth.json` has each, with a one-feed station on the field, a repository on another forge and a radar off its own image; Fourth renders it. Words searches every page of three configs for twenty-five of LSPC's words among the moved values. The private field's "Plattsmouth (KFNL), the nearest public airport" is said on LSPC's build only (Fourth, "says of its private field only what the config holds"). |
| 12 | "Prints no value that is not there" is tested before any data arrives | fixed | In part by tests: Fourth and Sdaz render the Current conditions, Winds aloft, Ceiling & sky and TAF cards with data in them. In full only by a run: the saved pages of three preview builds, with the fixtures' data, hold no "undefined", "NaN" or "[object" outside the talk's embedded images. No test saves pages. |
| 13 | The plugin keeps the validator out only while nothing in the app imports anything that runs from `shape.ts` | not a fault | Not at the start of this lane: lane E's Bundle test fails on each case (the brief's item 9, above), and it holds the script free of the file's notes and of a `source` naming a file of this repository. |
| 14 | The four gates hold for LSPC's config only | fixed | `7094f64`: `DZ_CONFIG=sdaz DZ_PREVIEW=1 npm test` and the same with `blank` exit 0. The counts are below. |
| 15 | Figures and statements in the document that a run does not bear out | fixed | `docs/dz-values-move-2026-12-02.md` is headed by each. `CLAUDE.md`'s paragraph on the comparison is corrected. Documents. |
| 16 | Two live scripts put a value that is now optional into an address | fixed | `b4ea95c`: `observationUrls` (`src/domain/iem.ts`), used by both. `iem.test.ts`, "gives none for a feed the station has not, and never the word \"undefined\" in an address". The scripts themselves were not run: they fetch. |
| 17 | With a repository set, every write-up link leads to LSPC's document paths in that repository | fixed | `bed3ff2`: `repoDoc` gives an address only on the build the paths were typed for. Address, "is not where the cards' write-ups are: no link to a file of LSPC's repository under its name, on any page". |
| 18 | Comments that describe behaviour the code does not have | fixed | All five: the page counter's and the page-text script's with their fixes (`bed3ff2`, `45f3bf0`), the jump-run image's, the site address's and the feeds' order (`b4ea95c`). The shape's field said the feeds' order was read; it says now that both are asked and the newer wins. |
| 19 | A reader's "Got it" would carry between two instances on one origin | waits for row 6 | The storage keys' prefix, and the walk's first question (one origin or two). Nothing here changes it; `docs/dz-values-move-2026-12-02.md` keeps it open under item 10. |

### The twelve changes that had passed every test

| Change | Caught now by |
|---|---|
| H1, the hook asks for an empty chain's TAF | Lines, "is not asked for, and the answer is \"not asked\"" |
| H3, the app's "both feeds" flag passed as true | Blank, "names the one feed on Data health's chip, never amber for want of the other" |
| H4, the hook's "both feeds" flag passed as true | The same |
| K6, the nearby poll asks `NE_ASOS` with no network set | Fourth, "asks no network where the config names no stations or no network" |
| K3, the key claims an orange ring where none is drawn | Fourth, "draws the cross and no ring, and says the landing areas are not drawn" |
| M6, the club citation's link falls back to LSPC's repository | Words, for each of three configs; Blank, "keeps the words of a write-up's link and draws no address for it" |
| M7, the gust note's link falls back to LSPC's repository | Blank, the same test. On a page it can no longer show: the note is not drawn where the config holds no comparison |
| M16, the counted host typed back to LSPC's | Fourth, "are sent to the config's own count address from its own host, and never to LSPC's" |
| K13, Data health's link | Lines, "are KOAX's radar page, Offutt's TAF on aviationweather.gov, and IEM's page on Data health's METAR row" |
| K14, K14b, K14c, a card's or the flag list's sources | Lines, "Surface wind names every feed the station has", "Current conditions names every feed", "the flag list says its values are from the station's feeds" |

## The bug hunt (23)

| # | Finding | Mark | What was done, or why not |
|---|---|---|---|
| C1 | The Share page draws LSPC's QR code under another drop zone's address | fixed | The adversarial review's 1. |
| C2 | Any other drop zone's page views are counted into the LSPC maintainer's GoatCounter account | fixed | The adversarial review's 2. |
| C3 | The TAF card gives a false reason for passing over the config's first station | fixed | `bed3ff2`: the sentence follows where that station was asked. The relay serves one station; of any other the card says "the NWS feed this page reads had no TAF for it when this was fetched". Fourth, "says the NWS feed had no TAF for the nearer station, whether or not a relay is set", for both. |
| C4 | `pageText.ts save` does not see the crash screen | fixed | `45f3bf0`: Page, "is the crash screen, which throws nothing and has text of its own". By a run on a build whose Share page throws: exit 1, "Share at 1280 px is the crash screen" and the same at 390 px, no file written for either; the starting script saved the same build with exit 0. |
| C5 | `save` never empties its folder | fixed | `45f3bf0`: a folder that holds files is refused, with their names. Page, "is refused, with the folder and what is in it named"; by a run, exit 2. |
| C6 | A station on or beside the field reads "about 0 mi N of the drop zone, not from the field" | fixed | `bed3ff2`: `stationWhere` and `stationSentence`, used by the banner and three cards. Fourth, the block "a reporting station on the field". |
| C7 | A repository address with a trailing slash, or one that is not GitHub's, gives broken links under GitHub's words | fixed | `bed3ff2`: `repoLinksFrom`. Site, the block "repoLinksFrom"; Fourth, the block "a repository on another forge, written with a slash at its end". |
| C8 | `pageText.ts`'s file server: a same-prefix sibling folder is readable, and one malformed request ends the run | fixed | `45f3bf0`: `sitePathOf`; a port in use is reported with exit 2. Page, "refuses a step out of the folder" and "refuses an address that cannot be decoded". By a run against a save in progress: the sibling's file 404, the malformed address 400, the save finishing with exit 0. |
| C9 | A one-feed station's failure names the feed that is never asked | fixed | `bed3ff2`: `observationFetch.test.ts`, "when a one-feed station has no report, names the feed that was asked and not the other"; the log's label too (`siteFeedNames`). |
| P1 | The radar ring is drawn for any radar from georeferencing measured at three sites near 41°N, and the card says it was measured | fixed | The naive review's A6. The ring is still drawn for an unmeasured radar, with the line in view that its place has not been checked there. |
| P2 | The jump-run image with a GPS point and separate landing areas says nothing about the landing areas | fixed | The adversarial review's 3. |
| P3 | Two unchanged live scripts now put `undefined` into a request, and ask NWS under the wrong id | fixed | The adversarial review's 16; the NWS address is by `nwsId`. |
| P4 | `scripts/shareQr.ts` under another config overwrites the one rows file every config's build draws | fixed | `bed3ff2`: it leaves rows made for another address alone unless given `--replace`, and LSPC's build would stop on rows that are not its own. By a run under the fourth config: exit 1, the file's checksum unchanged. |
| P5 | An address with a query or a fragment breaks the scan tag, and the printed address drops it | fixed | `bed3ff2`: `shareQrUrl`; the page prints the address whole. Share, "keeps an address's own query and fragment in their places"; Fourth, whose address has a query. |
| P6 | `compare` leaves out `_other-hosts.txt` | fixed | The adversarial review's 6. `save` now scrolls a screen at a time, and Jumpers' jump-run tiles are asked for (seen in the saved file). |
| P7 | Hour labels drop the half hour in a half-hour zone | left for the maintainer | Question 11. |
| nit 1 | The comment still names `DATA_SOURCES.awcTafPrimary` | fixed | `bed3ff2`. A comment. |
| nit 2 | The public-field note reads "The entry for <drop zone's name> (<id>)" | fixed | `bed3ff2`: "The entry for the airport E60." `sources.test.ts`, "opens a public field's own entry, and does not call it private-use". |
| nit 3 | Station and field identifiers are free text in the shape and go into several addresses unencoded | not a fault | Not since lane E: the check holds each to three or four capital letters and digits, and a network to capitals, digits and underscores, so none can carry a character an address would need encoded. |
| nit 4 | A misspelt name in `PAGE_TEXT_PAGES` is dropped in silence | fixed | `45f3bf0`. By a run: exit 2, naming it. |
| nit 5 | Nothing ties the `DZ_CONFIG` given to `save` to the config the build was made for | fixed | `45f3bf0`: `save` stops when the build's script does not hold the config's name, and writes what the set was saved from. By a run: exit 2. |
| nit 6 | `radarGeo.ts`: `lon - radar.lon` does not wrap at the antimeridian | fixed | `c887dd4`: `radarGeo.test.ts`, the block "a radar beside the 180th meridian". |
| outside | `CeilingSkyDays.tsx` prints a ceiling unrounded in each slot's spoken label | left for the maintainer | Question 12. It is on LSPC's page, which was not to change here. |

The six items the bug hunt listed as already in the first move's document, not counted above: the GPS attribution and the typed copies of the stations' values are fixed (the adversarial review's 3; the naive review's A8); the club citation's empty address is fixed (A12); the feeds' order is settled as a comment (the adversarial review's 18); the count address is fixed and the relay's host is allowed only where asked, with the relay's address, the base path and the storage keys still LSPC's (rows 6 and 7); the Arizona fixture build's TAF row is the fixtures' (B5).

## Left for the maintainer

1. **The preview line and the refusal.** Both are an agent's wording. The line: "This is a preview built for Skydive Arizona: its wind limits, dated facts and wording have not been entered yet, so parts of this page still describe another drop zone, the Lincoln Sport Parachute Club (LSPC)." It is drawn in the banner's box with the box's amber edge taken back to the plain border colour, above the heading on every page, and on the pages under `public/` as a strip in the dashboard's panel colours held at the top of the window. The refusal is quoted at the head of this file. Are these the words and the dress she wants?
2. **Whose page it is not** (A3). Until the banner's names, the tab's title and the heading move, a preview's banner says "not endorsed or approved by USPA, LSPC" and never names the drop zone the build is for. Should the preview line also say that the drop zone named has not endorsed the page, or does that wait for the wording's move?
3. **usairnet for another station** (A9). The link's address is now made from the station's state and identifier. usairnet's page was read for KPMV and for no other station, and nothing here could open one. Keep the link for a station nobody has opened it for, or draw it only where a config says the page exists?
4. **"The drop zone's own pages"** (A11). Skydive Arizona's "At the DZ" card says that over a list which includes AXIS Flight School's pages and an "Online waiver" link the config's own note says nobody opened and which may be the gear store's. Take those off the list, give the card words that fit links which are not the drop zone's, or print a link's caveat beside it?
5. **Where a citations review goes** (A13). With no repository the page now says it holds no address to send the answers to. Where should a reviewer of another drop zone's page send them: does a config need a way to be reached that is not a person's name in a file?
6. **Older words that read as advice or a verdict** (A15). The naive reader took three things on LSPC's own page that way, none from this work: "Plan to spot upwind: exit ~8,615 ft · 1.63 mi toward SSW (212°) of the target so you drift back over it."; "Flight category VFR" in the card's headline place; and the 10-day outlook's weather pictures with a word beside each (Clear, Thunderstorm, Fog). They are lspc-weather's. Does she want any of them changed there?
7. **"Not set" does not say by whom** (B1). "No radar site is set for this drop zone." sits on a page that also has a panel headed "Set your own thresholds", so it reads as something the reader could set, and an operator is not told the value belongs in the config. Should the three cards say so, and should they give a reader anywhere else to look?
8. **A landing area by leaving a list out** (B2, D3). A config that gives only a reference point gets it ringed and captioned "the landing area", because no `site.landingAreas` means the reference point is the one landing area. An operator who fills in one point has then claimed a landing area without saying so. Should a config have to say it in a field of its own?
9. **What a preview does not show an operator** (B3). Five parts a config could add leave no trace when absent: the "At the DZ" card, the Share link, the town and the identifier in the header, the "Nearby METARs" link, the TAF row. Should a preview list what its config leaves out, and where?
10. **Five oddities on LSPC's own pages** (C2), none from this work and none touched: (a) the ceiling-errors page says "the one the Blair AWOS (KPMV) reported", where every other page calls KPMV Plattsmouth; (b) `#citations` says the field is "12 miles from the station", where every card says 11 mi ENE; (c) About says "unless it is unreachable, when those cards name the fallback that answered, if one did", and the winds aloft have had no fallback since 2026-11-23; (d) the header reads "Lincoln Sport Parachute Club (Brown's Airport) (NE69)", two brackets in a row; (e) on the fixtures only, the TAF card says "Issued Sat 2:20 PM" and then "This TAF's valid period ended at Wed, Oct 28", and the Nearby METARs rows read "28 days ago". Which does she want fixed in lspc-weather?
11. **Half-hour time zones** (P7). `shortHour` prints "6am" for an hour that begins at 6:30, so a drop zone in a half-hour zone gets hour labels a half hour out beside times that are right. Should the config's check refuse a zone that is not on the whole hour, or should the labels carry the minutes? The reviewer's reason for calling it unlikely ("every zone NWS forecasts for is on the whole hour") was from memory and is not checked here either.
12. **A ceiling unrounded in a spoken label** (the bug hunt, outside the diff). The Ceiling & sky day tables' label for a slot reads "NWS ceiling 4,501.312 ft" on every build, LSPC's included, at least on the fixtures, whose heights are metres that do not convert to whole feet. Whether live data shows it was not checked. It is lspc-weather's code: fix it there?
13. **The sentences this lane wrote for a page**, each provisional: "No QR code has been made for this address, so there is none to scan here."; the card titles "No address to share" and "The dashboard's address"; "The ring's place has not been checked on this radar's image: where the image sits on the ground was measured on KOAX, KUEX and KDMX's, and is taken to be the same here."; "The drop zone is outside this radar's image, so no ring marks it."; "This page holds no comparison of that gust with KP08's reports."; "This page holds no comparison of the NWS and Open-Meteo cloud cover with KP08's reports."; on `#wind-errors`, "The reports are those of the station each section's title names, counted for another drop zone and not for this page's station (KP08)."; on `#parity`, "the station the comparison was run at, a few miles from the drop zone it was run for"; the winds-method page's "The card counts altitudes from the elevation this page holds for its reference point"; "this page reads no TAF for KP08"; "is nearer, but the NWS feed this page reads had no TAF for it when this was fetched"; "at the field"; "The entry for the airport E60." and "The entry for KZZV, where this page's observations are from; ZZ99 is private-use and has no entry."; "This page holds no address to send them to." and "This site's repository is not on GitHub, so no issue can be filled in from here"; the label "Source code". And one of LSPC's own now made from the config: the jump-run key's "as the maintainer believes it (date; caveat)" is "as <the config's source> believes it", which for a source that is a document reads oddly. Are these the words she wants?
14. **What the page comparison still cannot see** (the adversarial review's 7). It does not save the computed colour or visibility of any element, a state after a tap, or whether the trial layout's flag bar starts open. This lane held the styles by comparing the built stylesheet byte for byte, and the night and the narrow text by further saves. Is that enough for the next moves, or should the script be given a list of warning elements whose colour and visibility it saves?

## The naive review's ten wants of an Arizona jumper

1. A statement that the page is not Skydive Arizona's, with its name: row 6, and question 2.
2. Its landing areas on the image, and the restricted area's rule in view: the walk's question 4, hers.
3. The drop zone's landing-hazards note: the same question.
4. Exit altitude and separation for what it flies: row 3, and the walk's question 6.
5. A plain line that the page holds no wind limit of Skydive Arizona's own: row 4.
6. A cloud-base forecast for its own station, or none: fixed (A4): none.
7. A TAF card, pilot links and nearby-stations credit that name Arizona stations only: fixed (A8).
8. Student-equipment cards that are the drop zone's or absent: rows 4 and 7.
9. Comparison figures for its own station, or the comparison left off: fixed (A5, A7): left off, and said.
10. Somewhere to send a citations review: question 5.

## Tests changed, and why

No assertion was removed without one at least as strong in its place. New files: Fourth, Words, Address, Pure, Preview, Share, Lines, `tests/fixtures/dz/fourth.json`, and three support modules (`support/lspc.ts`, `support/dzMock.ts`, `support/domainUnderNode.ts`).

**Marked as holding LSPC's own values (`itLspc`, `describeLspc`), body unchanged: 113 tests and five whole blocks, in 37 files.** Each asserts a value of LSPC's build (a station's name in a card's words, a time in Central time, the field's elevation, a tile at LSPC's coordinates), so it runs under LSPC's config and is skipped under any other, with "[LSPC's own values: runs under LSPC's config only]" added to its title. By file, tests and whole blocks: advisories 4, ceilingSkyClouds 5, ceilingSkyNbm 7, citationsPage 2, disclaimer 1, dzConfigLspc 1 and three blocks, forecastAdvisories 4, forecastReach 1, geo 1, hourlyChart 3, jumpRunMap one block, nearbyMetars 6, observationFetch 4, openMeteoCredit 1, pageCount 1, panels 1, parityPage 2, radarGeo 1, radarPanel 2, reportAge 7, reviewUiApi 2, schulzeMethod 1, sharePage 12, skyDays 4, slippyTiles 2, sources 3, spot 2, sunPanel 2, surfaceWindRows 3, tafPanel 18, trialLayout 2, views 1, waiverSign 1, windsAloft 4, windsHour 1, windsMethodPage 1, and Lines' one block (new).

**Changed in what they assert or how they call the code:**

| Test file | What changed | Why |
|---|---|---|
| `paritySummary`, `parityPage`, `openMeteoCredit`, `surfaceRows` | Each call passes LSPC's zone, through a wrapper at the head of the file | The functions take the zone as an argument since `bed3ff2`; the records are LSPC's. The assertions are unchanged. |
| `sourceProvenance` | Each call passes Offutt as the first TAF station, through a wrapper; one test added with another station | The same, for the first TAF station. The added test is the one that fails when the function compares with Offutt by name. |
| `ceilingSkyNbm` | `deriveProvenance` given its two new arguments | Signature. |
| `dzConfig`, `dzConfigLoader`, `dzConfigBundle` | The loader's functions imported from `src/config/dz/load` | The loader moved out of `index.ts`. |
| `dzConfigLoader` | "is frozen all the way down": adds to the feeds' list where it reversed it; expects more than 5 parts under a preview, more than 20 under LSPC. One block added, on the refusal | A frozen list of one, as the sample's is, does not throw when reversed; the count was LSPC's size. |
| `dzConfigBundle` | Builds the other two configs with `DZ_PREVIEW=1`; four tests added (the refusal, the count address in the built policy, the relay's host, a failed build's own error) | The guard. |
| `dzConfigLspc` | The expected GPS point has its `source`, `date` and `caveat` | `SITE.gpsPin` carries them now. Stronger. |
| `dzSite` | "carries a GPS point's coordinates and not who gave it" became "carries a GPS point with who gave it, when, and what was not checked, and none of the file's note"; a block added on `repoLinksFrom` | The old test held the fault the adversarial review's 3 found. The file's `note` is still held out. |
| `dzValuesSdaz` | The Radar card: "not to contain KOAX" became four assertions on each place a radar is used (the loop, the link, the label, the name in brackets) | The card now names KOAX among the radars the mark was measured on, which is the fix for A6. One block added. |
| `dzValuesSdaz`, `dzValuesBlank` | Their stand-in for the config is a preview's (`support/dzMock.ts`) | A build for either is a preview, and its pages carry the line. Blocks added to both. |
| `jumpRunMap` | `SITE.gpsPin` held by `toMatchObject` on its coordinates; a latitude named as a figure where it was read from `SITE` at module level | The object has three more fields, held in `dzConfigLspc`; the module-level read threw under a config with no GPS point before any test ran. |
| `observationFetch` | "says the other feed was never one of its feeds" became "names the feed that was asked and not the other", with an IEM-only case and a both-feeds case | The old expectation was the fault (C9). |
| `sources` | The public field's note is "The entry for the airport E60."; absent sources are not rows of the two tables, and LSPC's four are held to be there | Nit 2; a config may leave a source out, and LSPC's presence is asserted once so the tables are no weaker for it. |
| `favicon`, `pageCount` | The policy is made by calling `contentSecurityPolicy` where it was read out of `vite.config.ts` as text; `countSkipReason`'s tests name the host they test with | The policy is a function of the config's count address now. These were tests of source text; they run the code. One test added on a build with no count address. |
| `thresholds` | The club's citation is expected to have no address on a build that is not LSPC's, and an `https://` one on LSPC's, in the two tests that held every citation to `https://` | A12, the adversarial review's 17: the address is LSPC's repository's. No in-app link is allowed in either case. |
| `radarGeo` | The radar and the point are named by their coordinates where they were read from `SITE`; a block added for the 180th meridian | The measurement is of KOAX's image, whatever config the run is for. |
| `iem`, `pageText`, `tafRelay` | Blocks added | New functions. |

## Proven by breaking it

Each change below was made to a copy-backed file, the named tests run, and the file restored from its backup and compared with it; all 82 were run again in one pass at the end. "Caught by" is the first test that failed. Every one failed by an assertion about the behaviour named, not by a crash.

| # | File | The change made | Caught by |
|---|---|---|---|
| 1 | `src/config/dz/load.ts` | `dzBuild` no longer refuses a config that is not LSPC's | dzConfigBundle: "is refused for any config but LSPC’s unless DZ_PREVIEW=1, with the reason and the way to build a preview" |
| 2 | `src/config/dz/load.ts` | `dzChoiceIsLspc` answers yes for every config | dzConfigLoader: "builds as a preview with DZ_PREVIEW=1, and with no other value of it" |
| 3 | `src/components/PreviewNotice.tsx` | `PreviewNotice` draws nothing on a preview | dzValuesFourth: "'About' renders, prints no value that is not there, and is headed by the preview line" |
| 4 | `src/App.tsx` | the line taken off the pages behind the dashboard (`App.tsx`) | dzValuesFourth: "'About' renders, prints no value that is not there, and is headed by the preview line" |
| 5 | `src/App.tsx` | the line taken off the dashboard's tabs | dzValuesFourth: "'Jumpers' renders, prints no value that is not there, and is headed by the preview line" |
| 6 | `src/App.tsx` | the line taken off the trial layout | dzValuesFourth: "'Trial Now' renders, prints no value that is not there, and is headed by the preview line" |
| 7 | `src/components/ErrorBoundary.tsx` | the line taken off the crash screen | dzValuesFourth: "heads the crash screen too" |
| 8 | `src/domain/previewPage.ts` | `withPreviewLine` returns the page without the line | dzPreview: "is the first thing in the body, held at the top of the window, in the dashboard’s plain panel colours and none that m..." |
| 9 | `src/config/dz/forNode.ts` | the Node preamble keeps an earlier run's config (its first version) | dzConfigBundle: "the built site" |
| 10 | `src/config/dz/preview.ts` | the preview line reworded to drop LSPC and add advice | dzPreview: "is one sentence that names the drop zone and says parts of the page still describe LSPC" |
| 11 | `src/config/share.ts` | `SHARE_CODE_IS_OURS` true for any address | dzValuesFourth: "prints its own address, draws no code, and says none has been made" |
| 12 | `src/components/SharePage.tsx` | the Share page draws the rows whatever it is told | dzValuesFourth: "prints its own address, draws no code, and says none has been made" |
| 13 | `src/domain/shareCode.ts` | `shareCodeFault` finds no fault for rows labelled for another address | shareCode: "has a fault to stop on, naming both addresses and the remedy" |
| 14 | `src/domain/shareCode.ts` | `shareCodeFault` trusts the label and does not compare the rows | shareCode: "has one too where the label is right and the rows are not: the label is only what a script wrote" |
| 15 | `src/config/pageCount.ts` | the count address typed back as LSPC's | dzConfigBundle: "allows the count address its own config names, and no counter host where the config names none" |
| 16 | `src/config/pageCount.ts` | the counted host typed back as LSPC's whenever an address is set (the review's M16) | dzValuesFourth: "are sent to the config’s own count address from its own host, and never to LSPC’s" |
| 17 | `src/config/contentPolicy.ts` | the policy always allows LSPC's count address | pageCount: "allows no counter host at all where the build has no count address" |
| 18 | `src/domain/shareCode.ts` | the scan tag appended as text | shareCode: "keeps an address’s own query and fragment in their places" |
| 19 | `src/config/pageCount.ts` | a host is counted on though the config names no count address | dzValuesAddressOnly: "counts page views on no host, though it has a host of its own" |
| 20 | `src/components/TafPanel.tsx` | the TAF card's reason follows only whether a relay is set | dzValuesFourth: "says the NWS feed had no TAF for the nearer station, whether or not a relay is set (relay false)" |
| 21 | `src/components/TafPanel.tsx` | "issues none" said of any reporting station | dzValuesFourth: "says what this page holds of the reporting station, and names this build’s own field" |
| 22 | `src/api/iem.ts` | the failure names both feeds whatever was asked | observationFetch: "when a one-feed station has no report, names the feed that was asked and not the other" |
| 23 | `src/hooks/siteSources.ts` | the log's label is "IEM and NWS" for every station | dzValuesBlank: "names the one feed on Data health’s chip, never amber for want of the other" |
| 24 | `src/components/JumpRunMap.tsx` | the GPS point's attribution typed back as LSPC's | dzValuesFourth: "attributes the GPS point to the config’s own source, date and caveat, and never to LSPC’s" |
| 25 | `src/components/JumpRunMap.tsx` | the key says "Orange ring: the landing area." where none is drawn (the review's K3) | dzValuesFourth: "draws the cross and no ring, and says the landing areas are not drawn" |
| 26 | `src/components/JumpRunMap.tsx` | the key says nothing of the landing areas beside a GPS point | dzValuesFourth: "draws the cross and no ring, and says the landing areas are not drawn" |
| 27 | `src/components/RadarPanel.tsx` | no word when the drop zone is outside the radar's image | dzValuesFourth: "draws no ring, and says in view that the drop zone is outside the image" |
| 28 | `src/config/site.ts` | every radar counted as one the mark was measured on | dzValuesSdaz: "says in view that the ring’s place was not checked on this radar’s image, and on which radars it was measured" |
| 29 | `src/components/WindsMethodPage.tsx` | the winds-method page's LSPC paragraph on every build | dzValuesSdaz: "says of the ground the winds table counts from only what the config holds" |
| 30 | `src/config/site.ts` | the cloud comparison quoted for any station | dzValuesSdaz: "quotes no cloud-cover comparison beside KP08’s name, and says the page holds none" |
| 31 | `src/config/forecastGustNote.ts` | the forecast-gust figures printed for any station | dzValuesFourth: "are not printed beside this build’s station: the cloud comparison, the forecast-gust note" |
| 32 | `src/components/WindErrorsPage.tsx` | `#wind-errors` names the build's station whatever the data | dzValuesFourth: "are not said to be this build’s station’s on the research pages" |
| 33 | `src/components/ParityPage.tsx` | `#parity`'s sun rows name the build's station whatever the data | dzValuesSdaz: "does not call the research pages’ station its own" |
| 34 | `src/hooks/siteSources.ts` | the NBM's bulletins asked for whatever the station | dzValuesSdaz: "does not ask the relay for the NBM’s bulletins, which are KPMV’s, and Data health has no row for them" |
| 35 | `src/config/sources.ts` | the nearby stations credited to Nebraska's network | dzValuesFourth: "credits its own state’s network, and asks that network" |
| 36 | `src/config/sources.ts` | usairnet asked for `state=NE` | dzValuesFourth: "links usairnet for its own station in its own state" |
| 37 | `src/config/sources.ts` | the NOTAM note typed back to KPMV | dzValuesFourth: "names its own station in the NOTAM note, and says of its private field only what the config holds" |
| 38 | `src/components/ErrorBoundary.tsx` | the crash screen's link typed back to Offutt's TAF | dzValuesFourth: "heads the crash screen too" |
| 39 | `src/config/site.ts` | `stationWhere` prints the distance and bearing for a station on the field | dzValuesFourth: "by the sentence’s own rule: a distance that rounds to no miles, whatever the bearing" |
| 40 | `src/config/site.ts` | the banner's sentence loses its at-the-field case | dzValuesFourth: "is said to be at the field on the banner, with no distance, bearing or "not from the field"" |
| 41 | `src/config/site.ts` | the repository's trailing slash kept | dzSite: "takes a slash off the end, so a link made from it has one slash and not two" |
| 42 | `src/config/site.ts` | every repository treated as GitHub's | dzSite: "makes a GitHub-shaped link only for an address on github.com" |
| 43 | `src/components/common/DocLink.tsx` | `DocLink` draws an anchor with no address | dzValuesAddressOnly: "is not where the cards’ write-ups are: no link to a file of LSPC’s repository under its name, on any page" |
| 44 | `src/config/thresholds.ts` | the club citation's link falls back to LSPC's repository (the review's M6) | dzNoLspcWords: "on any page built for Skydive Arizona’s" |
| 45 | `src/config/forecastGustNote.ts` | the gust note's link falls back to LSPC's repository (the review's M7) | dzValuesBlank: "keeps the words of a write-up’s link and draws no address for it" |
| 46 | `src/components/common/SourceLink.tsx` | `SourceLink` draws an anchor for an empty address | dzValuesAddressOnly: "is not where the cards’ write-ups are: no link to a file of LSPC’s repository under its name, on any page" |
| 47 | `src/config/site.ts` | `repoDoc` gives LSPC's document paths in any repository | dzValuesAddressOnly: "is not where the cards’ write-ups are: no link to a file of LSPC’s repository under its name, on any page" |
| 48 | `src/components/CitationsPage.tsx` | the new-issue link made for a repository that is not on GitHub | dzValuesFourth: "gets no GitHub-shaped link: no new-issue address, no file on main" |
| 49 | `src/components/sitePages.ts` | "Source on GitHub" for any repository | dzValuesFourth: "is linked as it is, without the slash, and not called GitHub" |
| 50 | `src/config/dz/index.ts` | `src/config/dz/index.ts` asks Node for its file system as it loads | dzPure: "never ask Node for its file system as they load, with or without a config handed to them" |
| 51 | `src/domain/windErrors.ts` | `src/domain/windErrors.ts` imports `SITE` again | dzPure: "load with nothing handed to them, but for the ones that read the drop zone’s limits, which say what is missing" |
| 52 | `src/domain/sourceProvenance.ts` | `describeTafSource` compares with Offutt by name, not its argument | sourceProvenance: "takes whichever station heads the chain as the nearest: it is an argument, and not Offutt by name" |
| 53 | `src/domain/paritySummary.ts` | `localHour` ignores the zone it is given | paritySummary: "buckets by the drop zone's local hour, with medians per block" |
| 54 | `src/hooks/siteSources.ts` | `siteProvenance` passes "both feeds" as true (the review's H3) | dzValuesBlank: "names the one feed on Data health’s chip, never amber for want of the other" |
| 55 | `src/hooks/siteSources.ts` | `siteObservationFeed` passes "both feeds" as true (the review's H4) | dzValuesBlank: "names the one feed on Data health’s chip, never amber for want of the other" |
| 56 | `src/api/nws.ts` | `fetchTafForChain` asks for an empty chain's TAF (the review's H1) | dataLines: "is not asked for, and the answer is "not asked", which is not "no TAF"" |
| 57 | `src/hooks/siteSources.ts` | `TAF_IS_FETCHED` true with no TAF station | dzValuesBlank: "asks for no TAF, so Data health has no row for one and a refresh does not wait on one" |
| 58 | `src/api/nws.ts` | `fetchTafAny` reads the first station of an empty chain | dzValuesFourth: "is asked for, since the chain is not empty; an empty chain is answered with no request" |
| 59 | `src/domain/nearbyMetars.ts` | the nearby poll's network falls back to `NE_ASOS` (the review's K6) | dzValuesFourth: "asks no network where the config names no stations or no network" |
| 60 | `src/domain/pageText.ts` | a crash screen is no problem to `savedPageProblems` | pageText: "is the crash screen, which throws nothing and has text of its own" |
| 61 | `src/domain/pageText.ts` | `sitePathOf` resolves a step out of the folder | pageText: "refuses a step out of the folder, however it is written" |
| 62 | `src/domain/pageText.ts` | `sitePathOf` throws on an address it cannot decode | pageText: "refuses an address that cannot be decoded, where it once threw and ended the run" |
| 63 | `src/domain/pageText.ts` | a folder that holds files is not refused | pageText: "is refused, with the folder and what is in it named" |
| 64 | `src/domain/pageText.ts` | two long stretches are not split on their shared lines | pageText: "are reported as the edited lines and nothing else" |
| 65 | `src/components/DataFreshness.tsx` | Data health's METAR link is the last feed's, not the first's (the review's K13) | dataLines: "are KOAX’s radar page, Offutt’s TAF on aviationweather.gov, and IEM’s page on Data health’s METAR row" |
| 66 | `src/components/SurfaceWindPanel.tsx` | the Surface wind card lists one feed of two (the review's K14) | dataLines: "Surface wind names every feed the station has, in order, and nothing else" |
| 67 | `src/components/MetarPanel.tsx` | the Current conditions card lists the feeds the other way round (K14b) | dataLines: "Current conditions names every feed the station has, in order, and nothing else" |
| 68 | `src/components/AdvisoryPanel.tsx` | the flag list drops the station's feeds from its sources (K14c) | dataLines: "the flag list says its values are from the station’s feeds and what is worked out here, and never from Open-Meteo" |
| 69 | `src/components/RadarPanel.tsx` | the Radar card lists no source | dataLines: "names its radar’s page as its source, and opens it from the image [needs a config with a radar]" |
| 70 | `src/domain/iem.ts` | `observationUrls` builds the NWS address from an absent id | iem: "gives none for a feed the station has not, and never the word "undefined" in an address" |
| 71 | `src/config/sources.ts` | LSPC's "Plattsmouth ... nearest public airport" on any build | dzNoLspcWords: "on any page built for the fourth, test-only config" |
| 72 | `src/config/site.ts` | `siteFrom` types "the maintainer" as the GPS point's source | dzSite: "carries a GPS point with who gave it, when, and what was not checked, and none of the file’s note" |
| 73 | `src/components/CitationsPage.tsx` | the reading log draws an anchor for a citation with no address | dzValuesFourth: "leaves no words drawn as a link with nowhere to lead, on any page" |
| 74 | `src/components/SharePage.tsx` | the Share page prints the path without the query | dzValuesFourth: "prints its own address, draws no code, and says none has been made" |
| 75 | `src/config/site.ts` | `TYPED_FACTS_ARE_OURS` true on a preview | dzValuesAddressOnly: "is not where the cards’ write-ups are: no link to a file of LSPC’s repository under its name, on any page" |
| 76 | `src/config/site.ts` | `HAS_BOTH_FEEDS` true for a station with one feed | dzValuesBlank: "names the one feed on Data health’s chip, never amber for want of the other" |
| 77 | `src/config/dz/load.ts` | `dzBuild` given an environment that names no config falls back to the process's (run under `DZ_CONFIG=sdaz DZ_PREVIEW=1`) | dzConfigLoader: "is not what LSPC’s is: built with nothing set, never a preview, whatever DZ_PREVIEW says" |
| 78 | `src/domain/radarGeo.ts` | the plain difference of two longitudes | radarGeo: "places a point just across the meridian by the short way round, not 359 degrees off the image" |
| 79 | `src/config/usStates.ts` | every IEM network read as Nebraska's | dzValuesFourth: "credits its own state’s network, and asks that network" |
| 80 | `vite.config.ts` | the copy to `beta/` throws after a failed build | dzConfigBundle: "fails with its own error when it fails part-way, not with the page copy’s "no such file"" |
| 81 | `vite.config.ts` | the relay's host allowed in every build's policy | dzConfigBundle: "allows the relay’s host only where the build asks the relay for something" |
| 82 | `src/config/tafRelay.ts` | `relayServes` true for any station | tafRelay: "is false for a drop zone with neither: its page asks the relay for nothing, and its policy need not allow it" |

Held by a run and not by a test, since each is one line of `vite.config.ts` or of a script that needs a browser:

- **The build stops when the committed QR rows are not its address's code.** With LSPC's `page.url` changed in a copy-backed `lspc.json`, `vite build` exited 1 with "The Share page’s QR code rows (src/config/shareQrRows.ts) were made for https://amelia-m.github.io/lspc-weather/?ref=qr, and this build’s address is https://amelia-m.github.io/lspc-weather-moved/?ref=qr: run \"npx tsx scripts/shareQr.ts\" for this config and commit the rows." The rule it applies (`shareCodeFault`) is tested.
- **The pages under `public/` carry the preview line.** The saved pages of three preview builds: 36 of 36 page loads headed by the line in each, Ceiling errors and the talk among them. The rule (`withPreviewLine`) is tested.
- **`scripts/pageText.ts`.** A used folder (exit 2, naming four of 74 files), a misspelt page (exit 2), a build that is not the config's (exit 2), a port in use (exit 2), the crash screen (exit 1, no file for it), a sibling folder's file (404) and a malformed address (400) asked of the server during a save that then finished with exit 0, and a host added to one set's `_other-hosts.txt` (`compare` exit 1). The rules behind each are tested in Page.
- **`scripts/shareQr.ts`** under the fourth config: exit 1, the rows file's checksum unchanged.

## LSPC unchanged

Saved before the first change: the fixture build of `e35b114` and its pages, by the starting script. The starting commit was also unpacked beside the worktree, so that its own script could be run against the final build.

- **The built files.** Both built with `BASE_PATH=/ VITE_USE_FIXTURES=true`. `diff -rq` of the final fixture build against the starting one names four things: the script's two file names, and `index.html` and `beta/index.html`, which differ in that file name alone (compared with the name set aside). The stylesheet is the same file, byte for byte (`index-injSpikw.css`), and so is every other file under `dist/`.
- **By the starting commit's script,** saving the final build: "the same: 72 files in both sets" against the set saved at the start (18 pages at 1280 and 390 px, text and markup).
- **By this lane's script,** saving the starting build and the final build: "the same: 73 files in both sets" at 1280 and 390 px; "the same: 37 files" at 320 px; "the same: 109 files" at a night clock (2026-10-31T04:45Z, 11:45 PM Central) at 1280, 390 and 320 px. The night set holds the "After sunset" flag, which the day set does not. The counts include the hosts each page asked.
- **It can fail.** LSPC's set against Skydive Arizona's preview: exit 1.

## The suite under each config

| Run | Exit | Passed | Skipped |
|---|---|---|---|
| `npm test` | 0 | 2,091 | 1 |
| `DZ_CONFIG=sdaz DZ_PREVIEW=1 npm test` | 0 | 1,936 | 156 |
| `DZ_CONFIG=blank DZ_PREVIEW=1 npm test` | 0 | 1,929 | 157 |
| Either without `DZ_PREVIEW=1` | 1 | | The refusal, before any test |

The one skipped under LSPC's config needs a config with no address. Under the other two: the tests marked as holding LSPC's own values, one or two that need a part the config lacks, and the five tests of one block of the setup lookup's file, which hold the lookup's saved answer for LSPC's point against the app's own configuration. That file is not this lane's to edit, so the block is skipped by its name in `vite.config.ts` under any config but LSPC's. The sample's run has six tests fewer in all because two tables of cases are as long as the config's own list of sources. `npm run lint`, `npm run typecheck` and `npm run build` each exit 0 with `DZ_CONFIG` unset.

## Found to be otherwise once run

- **The adversarial review's 13.** It built four cases of an app module importing from `shape.ts` and found the check's text back in the script each time. At the start of this lane three of the four fail lane E's Bundle test, and the fourth, `withoutNotes`, brings nothing of the check: lane E moved it to `published.ts`. The finding was true of the commit reviewed.
- **The bug hunt's nit 3.** Identifiers were free text at the commit reviewed; lane E's check holds their form.
- **The naive review's A12** counted two anchors with an empty address on `#citations`. There were three: the reading log's entry for the club's sign was the third.
- **The adversarial review's M7.** With the forecast-gust note drawn only where the config holds the comparison, a link falling back to LSPC's repository can no longer reach a page of another config; it is held at the constant.
- **The bug hunt's P6** on lazy images was right, and wider than it said: with a screen-at-a-time scroll the Jumpers page asks for the aerial tiles too.

Found by this lane's own tests and runs, in its own first versions, and fixed before the commit that carries them unless said: the Node preamble kept an earlier run's config, so the second build in one process was made from the first's (in `bed3ff2` as fixed; the message of `6e352b0` says it was fixed there, which is wrong); `dzBuild` given an environment naming no config fell back to the process's (`7094f64`); the build's QR refusal was replaced on screen by another plugin's error (`1287dc2`); on the talk the preview line was black on a dark deck and scrolled out of view on a phone (`f0b0ea1`).

## Assumed, left out, deferred

1. `src/domain/advisories.ts` still reads `SITE` (the station's identifier, the field's elevation, the time zone) from `src/config/site.ts`, and the citations and guidance from `src/config/thresholds.ts`; the limits themselves were already an argument. Those modules hold values and read no file, which is what the brief asks, but the station a flag names still follows the config the process was started for and is not passed in. Passing it in would have changed some seventy calls in two test files, and row 4 moves the same lines.
2. One block of the setup lookup's tests is skipped by name under another config, from `vite.config.ts`, because its file is out of bounds. If the lookup stays, its five tests of LSPC's point belong under `describeLspc`.
3. The scripts given the preamble import (`forecastKeep`, `liveSite`, `nwsGustArchive`, `pageText`, `reportCadence`, `shareQr`, `paritySummary`, `surfaceRows`, `windErrorsData`) were found by following imports from each script to `src/config/dz/index.ts`, and only `pageText` and `shareQr` were run: the rest fetch, or write tracked data. The live checks get the config through `vitest.live.config.ts`, which was type-checked and not run, for the same reason.
4. `TYPED_FACTS_ARE_OURS` is a stopgap: it keeps a handful of LSPC's typed sentences and LSPC's write-up paths off a preview. Each goes when its row moves. It is not a way to add a typed sentence.
5. LSPC's config is known by its place, `src/config/dz/lspc.json`. A copy of it elsewhere is refused without `DZ_PREVIEW=1`.
6. The NBM's bulletins not being asked for another station does not settle the walk's question 3 (whether the relay's one setting splits in two). The relay's address is still typed.
7. Whether usairnet has a page for any station but KPMV was not checked (question 3).
8. The states' names are a table of fifty-one in `src/config/usStates.ts`, typed from memory and not read at a source; a network that is not a state's is credited by its own id.
9. Skydive Arizona's preview script is 501 kB, over Vite's 500 kB warning (a warning, not a failure); LSPC's fixture build went from 491.6 to 497.2 kB in this lane.
10. `docs/open-questions.md` was not edited: it is the dispatching session's. The fourteen questions above need carrying to it.
11. `CLAUDE.md` was edited in two sentences (the page comparison, and the config's loader, guard and test runs). `README.md` was not.
12. Not built, each said where it would have gone: the page comparison saving colours, tapped states or the pages under `beta/`; a test that saves pages; a preview that lists what its config leaves out.
13. Left beside the worktree, none tracked: `fixes-values-dist-before`, `fixes-values-pages-before`, `fixes-values-pages-after-startscript`, six `fixes-values-pages-{before,after}-new-{day,narrow,night}` sets, `fixes-values-start-tree` (the starting commit unpacked, with a link to the same dependencies), and `fixes-values-scratch` (builds, saved sets, the breaking runs' list and results, logs, screenshots).
