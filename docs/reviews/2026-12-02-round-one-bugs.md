# Bug hunt: the setup lookup and the drop-zone config (2026-12-02)

Reviewed: `git diff b8420ba..HEAD` at `3376878`, in the worktree `review-bugs`. Read in full: `src/domain/dzSetup.ts`, `scripts/dzSetupLookup.ts`, `scripts/dzSetup.ts`, `src/config/dz/shape.ts`, `src/config/dz/index.ts`, `src/config/dz/shapeDoc.ts`, `scripts/dzConfigShape.ts`, the `vite.config.ts` change, `tests/dzSetup.test.ts`, `tests/dzConfig*.test.ts`, and the two documents. Nothing tracked was changed; `git status` is clean. The reproductions are in `review-bugs-scratch/` (`setup-repro.mts`, `config-repro.mts`, `geo-check.py`, `exit-pipe.mts`, the two live runs `hi.*` and `pa.*`). Two live runs of the lookup were made (Oahu, eastern Pennsylvania) and a handful of single requests to api.weather.gov, IEM and USGS; none to Open-Meteo.

Gates on the worktree as it stands: `npm test` 1,712 passed (also with `DZ_CONFIG=sdaz`), `npm run typecheck` exit 0, `npm run lint` exit 0, a build into scratch exit 0.

Counts: 14 confirmed, 5 plausible, 14 nits.

## Confirmed (each was run)

### C1. Outside the lower 48, every NWS TAF is missed and the table says there is none

- **Where:** `src/domain/dzSetup.ts:451` (`tafCodeOf`), used at 537 and by `scripts/dzSetupLookup.ts:146`.
- **Input:** any point whose stations do not start with K: Hawaii, Alaska, Puerto Rico, Guam. Run live for Oahu, `--lat 21.5795 --lon -158.1972`.
- **Wrong output:** `TAFS ISSUED BY NWS ... None within 150 mi.`, every station's `NWS TAF` column `no`, `NWS TAF products, by station ok 7 asked: 0 name the station, 0 name another, 7 have no product`, `All 10 answered.`, exit 0. Honolulu (PHNL), Kalaeloa (PHJR), Molokai (PHMK), Kahului (PHOG), Lihue (PHLI) all have NWS TAFs.
- **Why:** NWS's keys are the last three letters (`HNL`, `ANC`, `JSJ`); `tafCodeOf` strips only a leading K, so PHNL's code stays `PHNL`, `tafCodeListed` is false, and the feed is asked `location=PHNL`, which answers an empty list, read as "no product". From the saved run: `type=TAF&location=PHNL&limit=1 -> {"@graph":[]}`; `keys in the TAF location list: HNL true ; PHNL false ; ANC true ; JSJ true`; `PHNL: tafCode PHNL, listed false, IEM mark true, taf none`. Asked by hand the same hour, `location=ADU` held eight PADU products and `location=PADU` none.
- **A test holds the fault in place:** `tests/dzSetup.test.ts:307`, `expect(tafCodeOf('PADU')).toBe('PADU')`.
- **Why it matters:** a confident wrong negative with a clean exit, the failure the file's own header warns about. A drop zone in Hawaii or Alaska is told no TAF is in reach.
- **Fix:** take the code as the last three characters of any four-character identifier (or try both spellings), and keep the product-text check to tell the stations apart.

### C2. A station whose code is shared with another TAF station is read as having no TAF, depending on which was issued last

- **Where:** `src/domain/dzSetup.ts:131` (`limit=1`), 616-626 (`tafCheck`), 682 (`countsAsTaf`).
- **Input:** a point near Allentown, Pennsylvania, run live: `--lat 41.036 --lon -75.161`. KABE (Allentown, issued by KPHI) and PABE (Bethel, Alaska, issued by PAFC) both issue NWS TAFs under the code `ABE`.
- **Wrong output:** KABE, 30.6 mi and the nearest TAF, is not in the TAF table (it starts at KAVP, 35.7 mi) and its row reads `no (ABE is another station's, PAFC)`. `KABE ... listedFor ["reports"], tafCodeListed true, iemTafMark true, taf {"state":"other-station","issuedAt":"2026-12-01T23:24:00+00:00","issuingOffice":"PAFC"}`. Exit 0, `All 20 answered.`
- **Why:** only the newest product under the code is read. The feed that hour: `ABE: PAFC 23:24, KPHI 23:20, PAFC 17:40, KPHI 17:23`. Whichever office files last wins, so the answer flips through the day. Seen with two issuers in the same listing: ABE, ABR (Aberdeen SD and Utqiagvik), ACV (Arcata and Cordova), AGS (Augusta and Gustavus), AHN (Athens GA and Haines).
- **Why it matters:** both of the two lists the code trusts say KABE has a TAF, and the check meant to confirm it overrules them with a no. The same rule drops the Alaskan station whenever the lower-48 one filed last.
- **Fix:** ask for several products (`limit=10` or so) and look for one whose text names the station; say "another station's" only when none of them does.
- **Beside the diff, not reproduced:** the app asks the same way (`src/api/nws.ts:194`, `limit=1`), and the config's `stations.taf.stations[].nwsProductLocation` has no way to tell two stations under one code apart.

### C3. A build or a test run started from another folder fails before it starts

- **Where:** `src/config/dz/index.ts:74` (`root ?? nodeProcess.cwd()`), reached from `vite.config.ts:7`.
- **Input:** `cd / && <repo>/node_modules/.bin/vitest run --root <repo> tests/dzSetup.test.ts`, and `vite build <repo>` from `/`.
- **Wrong output:** `failed to load config ... DzConfigError: src/config/dz/lspc.json: the config: cannot be read (ENOENT: no such file or directory, open '//src/config/dz/lspc.json')`. With the loader's dependence on the working directory taken away (`DZ_CONFIG` given as an absolute path) the same command passes: `Test Files 2 passed (2), Tests 53 passed (53)`.
- **Why it matters:** the default config is found relative to wherever the command was started, not relative to the repository, so an editor's test runner or a script that passes `--root` breaks with a message that blames the config. Nothing before this change read the working directory in `vite.config.ts`.
- **Fix:** resolve a relative choice against the module's own location (`import.meta.url`, or Vite's root passed in), not `process.cwd()`.

### C4. USGS's resolution is printed as metres where the service gives it in degrees

- **Where:** `src/domain/dzSetup.ts:903, 1085, 1295` (`resolutionM`, `${p.resolutionM} m data`).
- **Input:** any point USGS answers from data that is not the 1 m lidar. Read live: Palmer, Alaska `"resolution":0.00003086419871794868`; a point in Manitoba `0.0000926` (a third of an arc-second); offshore San Diego `0.000278` (one arc-second). The lower-48 points tried all gave `1`.
- **Wrong output**, the Alaska answer put in place of the saved one: `Reference point  21.5795  -158.1972  232 ft  0.00003086419871794868 m data, 10/6/2012`, and `"resolutionM": 0.00003086419871794868` in the JSON.
- **Why it matters:** the figure is wrong by its unit (about 3 m, printed as 31 millionths of a metre), in the one line that says how far to trust the field elevation.
- **Fix:** name the field for what it is and print metres only when the value is one of the metre products (a value under about 0.01 is degrees: convert or print as arc-seconds).

### C5. A config saved with a byte-order mark, or as UTF-16, is refused as "not JSON"

- **Where:** `src/config/dz/index.ts:77-85`.
- **Input:** LSPC's config with U+FEFF in front (Notepad's "UTF-8 with BOM", Windows PowerShell 5's `Set-Content -Encoding utf8`), and the same as UTF-16 (PowerShell 5's `>`).
- **Wrong output:** `bom.json: the config: is not JSON (Unexpected token '﻿', "﻿{ "sche"... is not valid JSON)`, where the offending character is invisible; UTF-16 gives `Unexpected token '�'`. CRLF line ends and a path with spaces both read fine.
- **Why it matters:** the shape's header says the file is JSON so that someone who is not a programmer can edit it, on a Windows machine. A file that looks right and parses in every editor stops the build with a message that names no cause.
- **Fix:** strip a leading U+FEFF before `JSON.parse`, and say "saved as UTF-16" when the first bytes are FF FE.

### C6. On a CRLF checkout the field-list test fails and the writer leaves mixed line ends

- **Where:** `src/config/dz/shapeDoc.ts:120, 129`; `tests/dzConfigShapeDoc.test.ts:20-23`. The repository has no `.gitattributes` (`git ls-files .gitattributes` is empty).
- **Input:** `docs/dz-config-shape.md` with CRLF line ends, as `core.autocrlf=true` checks it out. Simulated on the file's text, not on a Windows checkout.
- **Wrong output:** `LF checkout: withFieldsTable(doc) === doc -> true`; `CRLF checkout: withFieldsTable(doc) === doc -> false ; lines ending LF only in what the script would write: 200 of 293`.
- **Why it matters:** the test's message then tells the maintainer to run the script and commit, and the script rewrites 200 lines with the other line end, every time.
- **Fix:** compare and write with line ends normalised (split on `\r?\n`, join with the document's own), or pin the file's line ends.

### C7. `--out` in a folder that does not exist: the run is thrown away after every request, with the exit status of a source failing

- **Where:** `scripts/dzSetup.ts:76`.
- **Input:** `--out scratch/no-such-folder/x.json`.
- **Wrong output:** the table prints, then `Error: ENOENT: no such file or directory, open '.../no-such-folder/x.json' at writeFileSync ... dzSetup.ts:76`, exit 1, no JSON and no saved answers.
- **Why it matters:** the document says exit 1 means a source did not answer and "both outputs are still written". Here every source may have answered and neither file exists, found only after some fifty requests.
- **Fix:** check the output paths are writable before the first request (or create the folder), and give a failed write its own exit status.

### C8. An empty `--lat` or `--lon` is taken as 0, and a state given as a word is dropped while the table says none was given

- **Where:** `scripts/dzSetup.ts:52-54` (`Number('')` is 0); `src/domain/dzSetup.ts:476` (the filter in `statesAround`).
- **Input:** `--lat "" --lon "" --states Arizona --out x.json` (an unset shell variable is the likely way to an empty value).
- **Wrong output:** `Free data sources for 0, 0`, four requests made for a point in the Gulf of Guinea, and `IEM ASOS networks FAILED not asked: no state is known for the point (the point lookup did not answer, and none was given)`. One was given. `statesAround` on `'Arizona,N.M.,az '` returns `[ 'AZ' ]`.
- **Why it matters:** `--states` is the documented way out when the point lookup is down, and a mistyped one fails without a word. An empty coordinate should be exit 2.
- **Fix:** refuse an empty or blank coordinate, and refuse (exit 2) any `--states` entry that is not two letters.

### C9. A key named like something every object inherits passes the "no unknown keys" check

- **Where:** `src/config/dz/shape.ts:304` (`key in fields`).
- **Input:** `site.referencePoint` with an extra key `constructor`, `toString`, `valueOf`, `hasOwnProperty` or `__proto__`.
- **Wrong output:** each `ACCEPTED` (the misspelt `elevationFT` beside them is refused), and the key is silently dropped from the checked config.
- **Why it matters:** small, but it is the exact behaviour the function's comment says cannot happen, and `in` on a plain object is the cause.
- **Fix:** `Object.hasOwn(fields, key)`.

### C10. An address check that passes `https:foo`, and a relay address with the trailing slash its own field forbids

- **Where:** `src/config/dz/shape.ts:165-181` (`link`), 723 (`relay.url`: "with no trailing slash").
- **Wrong output:** `extras.relay.url = "https:foo": ACCEPTED`, `"http:/x": ACCEPTED`, `"https://lspc-taf-relay.example.workers.dev/": ACCEPTED`.
- **Why it matters:** `new URL` repairs what a browser's `href` or a string join will not; a relay address ending in a slash makes `//nbm/...` when a path is added.
- **Fix:** require `^https?://` on the string itself, and refuse a trailing slash on `relay.url`.

### C11. A USGS answer whose value is empty is read as sea level

- **Where:** `src/domain/dzSetup.ts:347-350`, 1083.
- **Input:** `emptyReason('elevation', { value })` for values that are not a figure.
- **Wrong output:** `"" -> null ; 0`, `" " -> null ; 0`, `[] -> null ; 0`, `false -> null ; 0`, `true -> null ; 1`: each passes as an answer and becomes 0 ft or 1 ft.
- **Why it matters:** not seen from the service (what it sent for points without data was plain text, already caught), so low; but every elevation difference in the table hangs on this figure, and `Number()` turns absence into a plausible number.
- **Fix:** accept a number, or a string matching a decimal figure, and nothing else.

### C12. A test whose pattern cannot fail on the thing its title names

- **Where:** `tests/dzConfig.test.ts:240`: `toThrow(/^tests\/dzConfig\.test\.ts: the config: cannot be read|is not JSON/)`.
- **Why:** the alternation splits the pattern in two: "starts with the file and cannot be read", or "contains `is not JSON`" anywhere. `matches a message that names no file: true ; matches a wrong file: true`. The title says "naming the file".
- **Fix:** `/^tests\/dzConfig\.test\.ts: the config: is not JSON/`.

### C13. Under Vitest the config is not read from the file, which the header and the document say it is

- **Where:** `src/config/dz/index.ts:21-23, 90-96`; `docs/dz-config-shape.md`, "How a config is chosen" ("Under plain Node (a script run with tsx, a test, ...) nothing defines the constant").
- **Seen**, with a temporary test file since removed: `typeof __DZ_CONFIG__ under vitest: object | globalThis.__DZ_CONFIG__ === DZ: true | frozen: false`.
- **Why it matters:** in a test `DZ` is the one object `define` put on `globalThis`, unfrozen, shared by every module in the worker: code under test that changes it changes it for the rest of the file. And the file-reading branch is never the one a test of `DZ` exercises.
- **Fix:** correct the two texts; freeze the value (a deep freeze in `index.ts`) so the two routes cannot differ.

### C14. Importing `DZ` puts the whole validator and its field descriptions into the site's script

- **Where:** `src/config/dz/index.ts:29` imports `./shape`, whose description is built by calls at module load and cannot be dropped.
- **Seen:** a two-line page importing `DZ`, built through Vite's API with the same `define`: `bundle 24677 chars; getBuiltinModule 0; readFileSync 0; "cannot be read" 0; "not a field this config has" 1`. The file-reading code is gone, as the document says; about 20 KB of checks and "what it is" sentences is not.
- **Why it matters:** nothing imports `DZ` yet, so nothing today. Phase 2 will, on a page already near 480 KB.
- **Fix:** keep `DZ` in a module that imports types only from `shape.ts`, with the Node route in a file the browser never loads.

## Plausible (read only, or part seen)

### P1. A station IEM does not carry gets a cadence that is the API's, not the station's

`src/domain/dzSetup.ts:737-744, 1112-1120`. The NWS observation list holds five-minute readings without text and has gaps of its own. Seen live for the same two days: KPHX 226 observations, 27 with text; KLNK 33 observations in 48 hours. The synthetic run in `setup-repro.mts` gives `count 624, commonGap 5 min (528 of 623), withText 48`. So "Reports", "Commonest gap", "Minutes past the hour" and the silent hours describe the feed, and only the `From: NWS` column says so. A drop zone copying "5 min" into `reportInterval.minutes` would have overdue notices firing on the wrong clock. Fix: count the records with text for the cadence when the source is NWS, and say in the row that it is the API's holding.

### P2. Editing the config while the dev server or a test watch is running changes nothing until restart

`vite.config.ts:7, 83`. The file is read with `readFileSync` as the config loads, so Vite does not know to watch it. In `vitest` watch mode `tests/dzConfig.test.ts:244-254` would then compare the file as it now is with the stale constant and fail. Not reproduced. Fix: add the chosen file to the watch list (a small plugin calling `addWatchFile`, or `server.watcher.add`).

### P3. The time-zone check runs in the build's runtime, not the reader's

`src/config/dz/shape.ts:186-200`. Accepted here: `"america/chicago"`, `"EST"`, `"CST6CDT"`, `"+05:00"`, `"UTC"`. Node 22 knows offset zones and takes any letter case; an older browser may throw on the same string, which is the failure the function's comment says it prevents. Fix: accept only a name that reads back unchanged from `Intl.DateTimeFormat(...).resolvedOptions().timeZone`, or one in `Intl.supportedValuesOf('timeZone')`.

### P4. Rules the field descriptions state and the check does not hold

Each `ACCEPTED` in `config-repro.mts`: `forecastGust.to` before `.from`; a `studentSizes.sqFt` size that is on no chart row ("A canopy area on the chart"); `stations.nearby.stations` without the reporting station ("the reporting station among them"); a hop-and-pop exit above the usual exit; two landing areas with one name; `researchPages` naming a page twice; a tier's gust ceiling below its wind limit. None is in the document's list of rules across fields, so these are gaps, not contradictions.

### P5. `process.exit` straight after `console.log` on a Windows terminal

`scripts/dzSetup.ts:75-82`. On Linux through a pipe the 10,415-byte table arrived whole (`exit-pipe.mts`). Node writes to a Windows console asynchronously, where an exit right after a large write can cut it. Not reproducible here. Fix: set `process.exitCode` and let the script end.

## Nits

1. `scripts/liveFetch.ts:43, 56`: the `[retry]` line goes to stdout, so it lands in front of the table when the output is piped to a file (seen in the Oahu run).
2. `src/domain/dzSetup.ts:1035`: when the point lookup answers without `observationStations`, the line still says "the point lookup, which did not answer".
3. `src/domain/dzSetup.ts:1223-1232`: silent hours that wrap midnight print as two ranges (`00-02Z, 22-23Z`).
4. A pin on the reference point prints `0 ft N` (bearing of a point to itself is 0).
5. `scripts/dzSetup.ts`: a longitude typed east-positive (111.58) gets `HTTP 404` and "Call failed" with no hint at the sign; the same value passes the config check (`referencePoint.lon = 96.1085: ACCEPTED`).
6. `src/config/dz/shape.ts:111-122`: a name ending in a zero-width space, or holding a line break, is accepted; `text` trims only what `trim()` knows.
7. `shape.ts:148-162`: `0000-01-01` and `2099-12-31` are accepted as the day a fact was said. A future day would need the clock, which the module does not take.
8. `shape.ts`: `reporting.id` in lower case is accepted; nothing holds an identifier to capitals and digits.
9. `index.ts:44`: `DZ_CONFIG=sdaz.json` is looked for at the repository root (documented, and the message says how), and `UPPER.JSON` becomes `src/config/dz/UPPER.JSON.json`.
10. `index.ts:72`: "needs Node 22.3 or later" is also what a browser would be told; `getBuiltinModule` is in Node 20.16 too.
11. `docs/dz-config-shape.md` says a config at fault stops the build "with one line"; it is the line and a ten-frame stack.
12. `tests/dzSetup.test.ts:103-107`: the comment says the API "has never heard of" KMZJ; `api.weather.gov/stations/KMZJ` answers 200, and only its latest observation is a 404.
13. `scripts/dzSetupLookup.ts:69`: `readAt` is taken before the request, and a retry can put it 30 seconds early.
14. IEM answers 200 with no stations for a network it does not have (`DC_ASOS`, read live), which the lookup reports as IEM failing; right for a mistyped state, wrong for a point in the District of Columbia.

## Read and found sound

- Distances and bearings: four stations against an independent calculation (`geo-check.py`). KP08 12.683 mi 44.35°, KTUS 60.291 mi 141.50°, KPMV 11.381 mi 60.92°, KSUX 106.046 mi 352.51°: the same to three decimals as a law-of-cosines sphere, and within 0.2% and 0.15° of Vincenty on WGS84 (12.680, 60.239, 11.400, 105.930 mi).
- `nearestPlusWithin`: does not change its input, keeps ties in order, applies the cap before the count, and takes the edges inclusive (30 and 150 mi).
- `reportCadence`: the window's edges, duplicates, out-of-order reports, month ends, the gust pattern (VRB, three-digit gusts, a peak-wind remark), the T group, sky words in remarks, a report with no text.
- `parseIemReports` with commas in the text, CRLF, and a row with seconds (skipped).
- Alaska, Hawaii, Puerto Rico and Guam at IEM: every station id is four characters (205, 17, 7 and 5 stations read live), so the K-plus-three rule is not reached there.
- NWS's observation list for two days came whole (KPHX 226, back to the window's first minute); the `pagination.next` it carries did not hide anything.
- A failed source stays in its own lines: the saved-answer tests for one source failing hold, and the two live runs' retries did not disturb other answers.
- The validator's paths in nested lists (`extras.canopy.chart.rows[1].maxExit.novice[1]`, `limits.windTiers.tiers[2].id`, `stations.reporting.feeds[2].feed`), null against missing, a list for an object, a numeric string, 2026-02-29 and 2026-02-30, a date with a time, enum case.
- `withoutNotes` at depth leaves `notes` and `Note` alone; `optionalFieldsPresent` walks list items.
- The loader with a path holding spaces, CRLF line ends, a folder, a file that is not there.
- `tests/dzConfigLspc.test.ts`'s last test: read, and it can fail (any slipped value changes the list it is held to).

## Not got to

- A live run in Alaska or Puerto Rico (C1 was run for Hawaii only; the other regions rest on the key list and the `ADU`/`PADU` requests).
- `npm run dev` in a browser with a module importing `DZ` (whether `define` replaces or sets a global there).
- A Windows checkout: C5 and C6 were made on files written here, P5 not at all.
- `scripts/dzImageryCrop.mjs`, `dzImageryTiles.mjs`, `dzSourceSurvey.py` and the JSON configs' values against their sources: in the diff, outside the brief.
- IEM's `currents.json` for a network larger than one page, and whether `utc_valid` is ever a 1-minute reading rather than a METAR.
