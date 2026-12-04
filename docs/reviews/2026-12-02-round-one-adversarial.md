# Adversarial review of `b8420ba..HEAD` (round one: config, setup lookup, walk)

Reviewed 2026-12-02 in the worktree `review-adversarial` at `3376878`, by an agent (Claude Code) told to assume the work's claims wrong until shown otherwise. Every "ran" below is a command or a mutation run in that worktree; each mutated file was restored from a backup copy and `git status --short` was empty at the end. Nothing was committed or pushed. Network: `api.weather.gov`, `mesonet.agron.iastate.edu`, `epqs.nationalmap.gov` and `www.skydiveaz.com` only, under a generic client name; no request to Open-Meteo.

Severity: **1** a wrong result or a broken rule; **2** a weak test or an unsupported claim; **3** minor. Count: 4 at severity 1, 10 at severity 2, 6 at severity 3. Ranked most serious first within each.

## Severity 1: wrong result or broken rule

### 1. SDAZ's config marks one landing area as restricted and leaves out the rule its source puts on another

- **Where:** `src/config/dz/sdaz.json:25-34` (North, no `restriction`) and `:44` (Tunnel, with one); pinned by `tests/dzConfigSdaz.test.ts:209` (`[false, false, true]`).
- **Shown by:** fetched `https://www.skydiveaz.com/wp-content/uploads/2024/07/canopy-flight-policies.pdf` (200, plain curl), extracted page 1's image with `pdfimages` and read it. The same "Landing Area Rules" map the Tunnel quotation comes from reads "NORTH: 100 JUMPS REQUIRED"; the PDF's text says "You must have a minimum of 100 jumps to land in the North Landing Area", and the hazards PDF "if you have less than 100 jumps you must land in the South Landing Area". The shape's own line for `restriction` says it exists "so a restricted area is never drawn as one a visitor may plan on". A pin with a rule beside one area and none beside another reads as "no rule here", which is the all-clear failure CLAUDE.md names.
- **In its favour:** `docs/dz-config-shape.md:290` and open-questions ("raised by the config", item 4) say the two areas' own rules are not carried. The config and its test still present the three pins as "as the brief gives them".
- **Smallest fix:** give North the map's "100 jumps required" as its `restriction`, quoted, linked and dated like the Tunnel's, or remove the Tunnel's until all three are carried together.

### 2. The choices the brief calls "not the maintainer's decision" are not on the open list

- **Where:** `docs/open-questions.md:20-38` against `docs/dz-build-brief-2026-12-02.md` ("Provisional choices") and `docs/sdaz-handoff-2026-12-01.md:46` ("Deferred, for the maintainer", nine items).
- **Shown by:** `grep -c -i` over the lines the diff adds to `docs/open-questions.md`: "swoop" 0, "pond" 0, "middle of" 0, "Eloy Municipal" 0, "Load Organizers" 0, "provisional" 1 (the TAF chain only), "KCGZ" 1 (a distance, not the question). The whole file never names `sdaz-handoff`'s deferred list, so which station SDAZ reads (KP08 or KCGZ, her own question of 2026-12-02), whether the reference point stays the middle of three now that one is restricted, the hazards' form, and whether the swoop pond or the tunnel area gets a pin are open only inside a handoff file and a brief, while `sdaz.json` and `tests/dzConfigSdaz.test.ts:203-223` build them in. Also not carried: the lookup's "USGS gives 1,165 ft at LSPC's `SITE.dz`, where the app has 1,182 ft ... For the maintainer" (`docs/dz-setup-lookup.md:27`; confirmed here, USGS answered 1,164.8 ft), seven of the nine bullets under that document's "Not done, and assumed" (what counts as a reporting station, the 24-hour rule, the states asked, Alaska and Hawaii not run, the NWS cadence path never run live, USGS's terms unread, the counts not being options), and the shape document's "the move of scope row 1 has to round the point before it asks".
- **Rule:** the contract's acceptance 6 ("a list of what was deferred and what was assumed, carried into docs/open-questions.md") and the maintainer's global rule that a dispatcher carries every deferral onto the open list or leaves a pointer with the count.
- **Smallest fix:** one paragraph in `docs/open-questions.md` listing the five provisional choices as questions in full wording, with a pointer line to the handoff's nine and the two lane documents' lists, each with its count.

### 3. The lookup reads an empty TAF answer as "no TAF" and drops the nearest TAF without a word

- **Where:** `src/domain/dzSetup.ts:361-364` (`tafNewest` exempt from `emptyReason`), `:620` (state `none`), `:1215` (prints "no").
- **Shown by:** replayed `tests/fixtures/dzSetup/sdaz.answers.json` through `lookUpDzSetup` with the one answer for `products?type=TAF&location=IWA` changed to `{"@graph": []}`. KIWA, the nearest TAF and the first of `sdaz.json`'s chain, left the TAF table; KOLS at 104.8 mi took the fifth place; the source line stayed `NWS TAF products, by station  ok  9 asked: 8 name the station, 0 name another, 1 have no product`. Both NWS's TAF location list and IEM's mark name KIWA, and the module's own comment calls a 200 with an empty list "the failure that passes for success". Whether api.weather.gov serves an empty product list in practice was not observed: the fault was injected.
- **Rule:** lane C's acceptance 4, "a failed or empty answer from one source is reported as that".
- **Smallest fix:** when the code is in NWS's list and IEM marks the station, treat an empty product list as `not-read` ("listed by NWS and IEM; no product returned"), not `none`.

### 4. The validator accepts and silently drops keys it says it refuses

- **Where:** `src/config/dz/shape.ts:304` (`key in fields`, which is true for every name on `Object.prototype`); the rule is stated at `shape.ts:273-279` and in `docs/dz-config-shape.md` ("A key the shape does not have fails, with its path").
- **Shown by:** a scratch script calling `parseDzConfig` on `sdaz.json` with `constructor`, `toString`, `hasOwnProperty`, `valueOf` and (through `JSON.parse`) `__proto__` added: all accepted, each dropped from the result. A real build with such a file (`DZ_CONFIG=<scratch>/odd.json npx vite build`) exited 0. The test "comes back as it went in" (`tests/dzConfig.test.ts:42-46`) cannot see it, since no config has such a key.
- **Smallest fix:** `Object.hasOwn(fields, key)` in place of `key in fields`, with one test that plants `toString`.

## Severity 2: weak test or unsupported claim

### 5. Most of the validator's rules have no test: 12 of 18 mutations of it pass the suite

- **Where:** `tests/dzConfig.test.ts` against `src/config/dz/shape.ts` and `index.ts`.
- **Shown by:** each mutation applied alone, the five new test files run, the file restored. **Survived:** the lower bound never checked (`shape.ts:138`); the whole-number rule removed (`:137`); a string with a space at one end accepted (`:118`); NaN and Infinity accepted (`:134`; `1e400` in JSON parses to Infinity); `oneOf` accepting any string, so any feed, `use`, `binds` or research page id (`:208`); a link of any scheme, `javascript:` and `data:` included (`:177`); a provenance `url` not checked as an address (`:260`); `hopAndPop` and `windsTableFold` no longer held under `highest` (`:517`); `highKt` below `lowKt` accepted (`:542`); a pair of any length (`:251`); the borrowed-comparison check on `forecastGust` alone (`:767`); and the not-JSON error losing the file's name (`index.ts:85`). **Killed:** the real-day check, the upper bound, the IEM network rule, source-with-date, `withoutNotes` in lists, and the build handing the bundle the file with its notes.
- **Why it matters:** the brief asks that each new test be proven by breaking the code it names; these twelve rules are documented in `docs/dz-config-shape.md` and can be deleted with the suite green.
- **Smallest fix:** one refusing case per rule in the "a config at fault" block, and for `index.ts:85` fix the test's pattern (finding 16).

### 6. The validator lets through configs that would build a wrong or broken page

- **Where:** `src/config/dz/shape.ts:345` (`stationId` is plain `text`) and the cross-field checks at `:461-466`, `:516-523`, `:757-776`.
- **Shown by:** the same scratch script, each change made alone to `sdaz.json`, each **accepted**: a station id of `kp08`, `K P 08!!` or `../../x?y=1&z` and an IEM network of `AZ_ASOS&x=1` (both later go into feed addresses); the reporting station missing from `stations.nearby` although the field says "the reporting station among them"; the same station twice in `nearby`, in the TAF chain, in `aircraft`, in `links`, in `researchPages`, and two landing areas with one name; `nearby.iemNetwork` differing from the reporting station's own; an `nws` feed id of `KLNK` under station `KP08`; `limits`, `jumping`, `exitAltitudes`, `facts`, `extras` and `page` as `{}`, a second spelling of "absent" beside the rule that there is one; dates `9999-12-31` and `0000-01-01`; a point at 0, 0 and a reporting station, landing area or radar on another continent; an elevation of 1e9 ft, an exit of 1e7 ft, an airspeed of 9,999 kt, an interval of 1e6 minutes; `hopAndPop` above `usual`; `https:foo` and an address with a password in it; a "short" quotation of 5,000 characters; `signPhoto.file` of `../../etc/passwd`; a `caveat` or `url` on an object with no source; and LSPC's whole comparison block with its `station` string changed to `KP08`, which the comment at `:763-765` says "fails here".
- **Refused that a real drop zone would need:** stations in more than one IEM network (`nearby.iemNetwork` is one string; the lookup's own LSPC run asks IA, KS, MO and NE, `tests/dzSetup.test.ts:187`), and posted limits in knots (on the open list already).
- **Smallest fix:** a station-id pattern (`^[A-Z0-9]{3,4}$`) and an IEM-network pattern, uniqueness on the five lists, the reporting station required in `nearby`, and a refusal of an object with no field of its own.

### 7. Nothing holds SDAZ's quotations, pins or caveats to anything

- **Where:** `tests/dzConfigSdaz.test.ts:176-184`, `:219-222`, `:248-256`.
- **Shown by:** mutations of `src/config/dz/sdaz.json`, all **survived**: a hazard heading reworded ("With light winds in the North Landing Area"); the tunnel restriction reworded ("sometimes reserved, ask before landing here"); North's name put on South's coordinates (the test checks only that each pin is 500 to 950 ft from the reference point); the restriction's caveat (made in 2014, no revision date) removed; KP08's elevation changed to the NWS figure. The assertion at `:222` that the cases hold "no bearing or wind speed of anyone's choosing" cannot fail: the shape allows a case only a string, and a string may hold a bearing.
- **In its favour:** the values themselves are right today. Checked here against the sources: the five headings and the tunnel wording (the two PDFs), the three centres (the DZ's map against `docs/img/sdaz-landing-areas-2026-11-30.jpg`), 13,000 ft "above ground level" (the tandem page), the fleet (Aircraft Policies).
- **Smallest fix:** pin each quotation by a fingerprint of its text as the SIM parts are pinned, and hold each named pin to its own bearing from the reference point (North NW, South SSW, Tunnel E).

### 8. With IEM's network unread, the "nearest 5" list omits the nearest station and the section does not say so; a test pins this

- **Where:** `src/domain/dzSetup.ts:1320-1340`; `tests/dzSetup.test.ts:486-510`.
- **Shown by:** replay with `geojson/network/AZ_ASOS.geojson` answering 503. The section headed "REPORTING STATIONS (METAR): the nearest 5" lists KCGZ, KA39, KCHD, KIWA, KFFZ. KP08, the nearest station and the one `sdaz.json` reads, is gone, as are KMZJ and KAVQ. The only signs are "not read" in the IEM column of the rows that remain and the SOURCES table further down (exit status 1). The closing line says what rests on a failed source "says 'not read', which is not 'none'"; nothing says it of the missing rows.
- **Smallest fix:** when a candidate source failed, print one line under the heading: "IEM's network for AZ was not read: stations only IEM lists are missing from this table."

### 9. Six of fifteen mutations of the lookup pass its tests, two of them on the "failed is not absent" line

- **Where:** `tests/dzSetup.test.ts` against `src/domain/dzSetup.ts` and `scripts/dzSetupLookup.ts`.
- **Shown by:** **survived:** every failed by-name request read as 404, "the API does not serve the station" (`:971`; no test fails a by-name request with anything but a 404); the by-name source line always `ok`, so such a failure no longer sets exit status 1 (`:1139`); IEM's offline mark ignored when its newest reports were not read (`:673`); round the clock claimed from under a day (`:835`); a K put before an IEM id of any length (`:458`); TSNO counted in a report's body (`:840`). **Killed (nine):** the quiet-station rule, the empty-answer check, the reversed bearing, the reversed elevation difference, the cadence window, "None within" with sources unread, a refusal kept as an answer, `unasked`, the silent list's reach.
- **Smallest fix:** one test that answers `observations/latest` with a 503 and wants "not read" in the row and `FAILED` on the source line.

### 10. What the page may print states more than the sources do, because the qualifiers are in notes the build strips

- **Where:** `src/config/dz/sdaz.json:19-21`, `:135-150`; `withoutNotes`, `shape.ts:817`.
- **Shown by:** read, and one build. `DZ` has every `note` removed. In `sdaz.json` the notes hold "provisional, not yet the maintainer's choice" (beside a printable `source` of "the maintainer" on the reference point and "confirmed by the maintainer" on three pins), "For special events, by that page" (DC-3, Beech-18), and "Not on the Aircraft Policies page" (the Huey, from one boogie). So the printable config lists five aircraft the drop zone flies with no qualifier, and attributes to the maintainer a point the same file says is not yet her choice. With one line added to `src/main.tsx` for a build with `DZ_CONFIG=sdaz` (restored after), the script held "the maintainer" 24 times and no "provisional".
- **Smallest fix:** put a qualifier a reader needs in `caveat` (which the page may print), and keep `note` for the file's reader only.

### 11. Reading the config ships the whole validator and its field descriptions, and a source that cites a private document

- **Where:** `src/config/dz/index.ts:29`, `:96`; `vite.config.ts:83`.
- **Shown by:** the same one-line build. The script grew from 481.94 kB to 506.24 kB; it held "scope row" 9 times, "not a field this config has", `DzConfigError` and the field list's sentences, because `DZ_CONFIG_SHAPE` is built at module load and cannot be shaken out. It also held the `source` string "(docs/sdaz-handoff-2026-12-01.md, Deferred 1)", a path in a private repository, in a field the page may print. The file-reading code was not in it, as claimed.
- **On "no behaviour change":** sound today. `vite build` of the base tree (exported with `git archive b8420ba`) and of HEAD, and HEAD with `DZ_CONFIG=sdaz` and `=blank`, are identical file for file by `diff -rq`.
- **Smallest fix:** move `withoutNotes` and the `DzConfig` type to a module with no shape in it, so `index.ts` imports the validator only on the Node path.

### 12. Links the sandbox could not open carry no word that they were not opened

- **Where:** `src/config/dz/sdaz.json:188` (Load calls), `:209` (AXIS Flight School) and the Pathfinder PDF after it.
- **Shown by:** read only, not run (those hosts are outside this review's network). `docs/sdaz-source-survey-2026-11-30.md:82` says the load-call host "is not on the sandbox's list either", and the wind-limits research says `www.axisflightschool.com` is outside the network. CLAUDE.md, "At the DZ": "a link she gives and the sandbox cannot open says so in the config's comment". Only the waiver link says so. The five `www.skydiveaz.com` links, the menu PDF among them, were opened here and are what their labels say.
- **Smallest fix:** a `note` on each of the three saying it was not opened from the sandbox and when.

### 13. The brief says nothing else in the contract changes, and dispatches a lane on the contract's first non-goal

- **Where:** `docs/dz-build-brief-2026-12-02.md:3` ("nothing else in it changes") and `:42` (lane C, "the template plan's setup command"); `docs/task-contract-dz-config.md:25` ("No setup command") and `:3` ("Nothing in it has started").
- **Shown by:** read only. Her instruction of 2026-12-01 may well cover it; the two documents as written do not agree, and the contract still tells a fresh session to ask her before writing a file.
- **Smallest fix:** a dated line in the contract naming what round one built under the brief and which non-goal her instruction lifted.

### 14. The equality test's "held" includes values held to a literal typed in the test, not to the app

- **Where:** `tests/dzConfigLspc.test.ts:194-197` (feed kinds and order), `:273` (`binds`), `:435-443` (research page ids, through the test's own table), `:250` (one aircraft).
- **Shown by:** read only, not run. `NOT_HELD` is honest as far as it goes and is machine-held: adding an invented hop-and-pop exit, a hazards block, a caveat, or a source on the field elevation to `lspc.json` each failed the last test, and swapping the two feeds failed three. But for these four the other side of the comparison is the test file, so the app could change (read NWS first, say) with the suite green.
- **Smallest fix:** name them in the file's header as "held to this file", or compare with what the app does.

## Severity 3: minor

### 15. Comments and a document describe behaviour the code does not have

- `src/config/dz/index.ts:21-23` and `docs/dz-config-shape.md:23` say that under a test "nothing defined" the constant. A probe test (added, run, removed) showed `typeof __DZ_CONFIG__ === 'object'` under Vitest: the config's `define` applies there too.
- `src/config/dz/shape.ts:359`: "An altitude above the ground, with who gave it". The shape does not require a source on an altitude (`exit usual without source` was accepted).
- `shape.ts:108-110`: "absent has one spelling", against the empty objects of finding 6.
- **Fix:** reword each to what the code does.

### 16. Three assertions that cannot do their job

- `tests/dzConfig.test.ts:240`: `/^tests\/dzConfig\.test\.ts: the config: cannot be read|is not JSON/` is "A or B", so "is not JSON" passes without the file's name (the mutation in finding 5).
- `tests/dzConfigShapeDoc.test.ts:30-31`: the table's length is compared with the rows it was made from.
- `tests/dzConfigSdaz.test.ts:222`: see finding 7.
- **Fix:** group the alternation; drop or replace the other two.

### 17. Figures that disagree between documents, and one false statement

- `docs/dz-config-shape.md:287` says eleven browser-storage keys in "`App.tsx` and three other files"; the code has twelve in five files (`git grep -o "'lspc:[a-zA-Z]+'" -- src`), as the walk says.
- The survey's first point is "0.3 mi" from the reference point in `docs/dz-config-walk.md:8` and `tests/dzConfigSdaz.test.ts:163`, and 0.44 mi in `docs/dz-setup-lookup.md:23` and `tests/dzSetup.test.ts:82`. Worked here: 0.44 mi (0.30 mi is its distance from the North area's centre).
- `docs/sdaz-source-survey-2026-11-30.md:79` still says the two points are "in the same NWS grid cell"; `docs/dz-config-shape.md:274` found PSR 173,27 and 174,27 (174,27 confirmed here).
- `docs/dz-setup-lookup.md:35` says KDMA and KLUF "are listed as reporting stations with no TAF shown"; neither is in the replayed Eloy table (`grep -c` 0 and 0). KOFF is, as said.
- **Fix:** correct each in place.

### 18. House rules in the added documents

- `docs/sdaz-handoff-2026-12-01.md:84-196` (the note "as given") is wrapped a sentence a line, 22 line pairs, and holds the maintainer's first name six times; `docs/licence-notice-draft.md:11` holds her full name outside the credit line the brief allows it in. No other person's name was found but bylines of published USPA pieces (`docs/skydiving-aircraft-research-2026-11-30.md:57`, `:110`, `:189`); the two phone numbers and two email addresses are businesses' public lines.
- `docs/sdaz-source-survey-2026-11-30.md:82-85` and the handoff's note copy the saloon's hours, the winter hours and the rental sheet's prices, which the same documents say are link-only.
- Em dashes in added lines: 0 by a count of the bytes e2 80 94 (four escapes written as backslash-u2014, each quoting existing text).
- **Fix:** hers to decide whether a pasted note is reflowed; cut the copied hours and prices to a link and a date.

### 19. The lookup asks whatever address an answer names

- **Where:** `scripts/dzSetupLookup.ts:128` and `:147-148`.
- **Shown by:** replay with the point's `observationStations` and one product's `@id` changed to `https://elsewhere.example/...`: both were requested. `scripts/dzSetup.ts` says it asks three hosts "and nothing else".
- **Fix:** refuse an address whose host is not `api.weather.gov`.

### 20. `DZ_CONFIG` takes any path, and the not-JSON error prints the file's opening

- **Where:** `src/config/dz/index.ts:42-45`, `:85`.
- **Shown by:** `DZ_CONFIG=<a scratch text file> npx vite build` printed `is not JSON (Unexpected token 'm', "made-up-se"...`. Harmless while only the maintainer sets the variable; a build log is where it would land.
- **Fix:** report "is not JSON" without the parser's excerpt.

## Attacked and found sound

- **`npm test` touches no network.** Run with both proxy variables pointed at `127.0.0.1:9` and a preloaded hook logging every `fetch`, `net.Socket.connect` and `dns.lookup`: 111 files, 1,712 tests passed, no call logged; a probe test confirmed the hook fires inside a Vitest worker.
- **The four gates:** `npm test`, `npm run lint`, `npm run typecheck` exit 0; `vite build` completes (and see finding 11 for the byte comparison).
- **LSPC's equality test** catches a value changed, removed or added (five additions and a reorder tried). `NOT_HELD` is exactly what slips.
- **Notes do not reach the bundle** (`withoutNotes` at every depth; two mutations killed; the built script held no `"note"`).
- **SDAZ's values against their sources,** read 2026-12-02: reference point elevation (USGS 1,507.98 ft) and the three areas (1,506.1, 1,508.9, 1,509.6); grid PSR 174,27, radar KIWA "Phoenix" at 33.28916, -111.66999, America/Phoenix (api.weather.gov); KP08 at 32.936, -111.4265, 473.33 m, and the three TAF stations' positions (IEM's AZ_ASOS list); "Coolidge Municipal Airport" and 479.76 m (api.weather.gov); the reference point is the centroid of the three pins to five decimals.
- **The lookup's distances and bearings,** worked by hand with a separate haversine: KP08 12.68 mi at 044, KCGZ 15.03 mi at 314, KIWA 35.03 mi at 353, the radar 33.87 mi, KPMV from `SITE.dz` 11.38 mi at 061; North 815 ft, South 594 ft, Tunnel 857 ft.
- **The lookup ranks nothing:** the table's words, its "how to read this" lines and the test at `tests/dzSetup.test.ts:731-737`; its client name carries no personal detail.
- **The walk's counts reproduce** at `e7b184c`: 424 lines in 113 files with 223 comments, 316 in 79, 319 in 77, 12 storage keys, 55 of 106 test files.
- **The lookup document's counts:** 39 and 52 saved requests, 51 tests, fixture sizes.
- **Purity:** no `Date.now`, `fetch`, `process` or module state in `src/domain/dzSetup.ts`; time is passed in.

## Not got to

- The walk's 520 lines cell by cell (its counts and a handful of cited values only), and every "under SDAZ" cell, which the walk itself says is a reading and not a render.
- `docs/dz-template-plan.md`, `docs/skydiving-aircraft-research-2026-11-30.md` and `docs/sdaz-wind-limits-research-2026-11-30.md` fact by fact.
- A live run of the lookup (replays of the saved answers only), and whether api.weather.gov ever serves the empty product list of finding 3.
- SDAZ's five links on hosts outside this review's network (axis.tools, the load calls, the waiver, AXIS Flight School and its PDF).
- `lspc.json`'s values against outside sources (they are the app's existing values, held by the equality test).
- `scripts/dzImageryTiles.mjs`, `scripts/dzImageryCrop.mjs` and `scripts/dzSourceSurvey.py` beyond their request headers; any browser render; `scripts/liveSite.ts`.

## What this review itself did that the maintainer should know

- Pointed `DZ_CONFIG` once at `/etc/hostname` to see what the not-JSON error prints. That read a machine file outside the worktree without asking; the error showed its first two characters in the session's output, nothing was written, and finding 20 was then shown with a made-up scratch file.
- `npm run typecheck` left three ignored `tsconfig.*.tsbuildinfo` files in the worktree; `git status --short` is empty.
- Scratch scripts, backups, fetched pages and five builds are in the session's scratchpad, not in the worktree.
