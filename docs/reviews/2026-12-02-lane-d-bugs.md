# Lane D, bug hunt: the first move behind the drop zone's config

Written 2026-12-02 by an agent (Claude Code), reviewing `git diff 3376878..0c9fd72` in the worktree `review2-bugs` (its HEAD, `36dbc6d`, differs from `0c9fd72` in five files under `docs/` only; read with `git diff --stat 0c9fd72..HEAD`). Nothing was fetched from any outside host: every render was on the fixtures, and the only requests were to this machine's own port. No tracked file was changed; `git status --short` was empty at the end. Scratch files are in `review2-bugs-scratch/` (three configs' builds and saved page sets, one adversarial config, two small scripts).

"Confirmed" means I ran it and the output is quoted. "Plausible" means read only, with the check that would settle it. "Documented" means `docs/dz-values-move-2026-12-02.md` already names it as open; those are listed briefly at the end and not counted.

Counts: 9 confirmed, 7 plausible, 6 nits.

The scratch config most findings use is `review2-bugs-scratch/adv-south.json`: a made-up drop zone with `page.url` `https://example.org/dz`, `page.repoUrl` `https://gitlab.com/group/project/`, a reporting station at the reference point itself served by IEM only, a GPS point beside separate landing areas, a one-station TAF chain, and a half-hour time zone. It passes `parseDzConfig`, builds, and all 36 page loads save with exit 0.

## Confirmed

### C1. The Share page draws LSPC's QR code under another drop zone's address

- **Where:** `src/components/SharePage.tsx:48-76` (draws `SHARE_QR_ROWS`), `src/config/shareQrRows.ts` (one committed file, made for LSPC's address), `src/config/share.ts:14-16`.
- **State:** any config whose `page.url` is set and is not LSPC's. The change guards `SITE_URL === undefined` only. `share.ts`'s own new comment says "the committed rows (another site's) must not be drawn"; they are.
- **Reproduction:** `DZ_CONFIG=<scratch>/adv-south.json npx tsx <scratch>/qrcheck.ts`:

  ```
  config share address: https://example.org/dz?ref=qr
  rows the Share page draws == rows for LSPC address: true
  rows the Share page draws == rows for this config address: false (33 vs 29 modules)
  ```

  and the built page's saved text (`set-adv/share@390.txt`): the address `https://example.org/dz` printed under the code, the code labelled `QR code: scanning it opens this dashboard at https://example.org/dz`. `vite build` did not fail; only `tests/sharePage.test.ts` would, and only if someone runs the suite under that config.
- **Why it matters:** a jumper at the other drop zone scans the code on a phone held up at manifest and lands on LSPC's dashboard: LSPC's station, LSPC's waiver tiers. `SharePage.tsx`'s new comment names exactly this harm for the missing-address case.
- **Fix:** draw the code only when the committed rows are the code for this build's `SHARE_QR_URL` (make the rows at build time for the chosen config, or keep them per config and refuse to draw on a mismatch, saying the code has not been made).

### C2. Any other drop zone's page views are counted into the LSPC maintainer's GoatCounter account

- **Where:** `src/config/pageCount.ts:21` (endpoint, still typed) and `:29` (host, now from the config); `vite.config.ts:29` (the policy's `img-src` still allows the endpoint).
- **State:** any config with `page.url` set. Before the change the counted host was LSPC's by constant, which is what kept "a fork ... deployed to its own github.io" from counting "into the maintainer's account" (that file's own comment). Now the host follows the config and the endpoint does not, so a second drop zone that fills in its address, as the config asks, passes the host check on its own host. `extras.pageCount.endpoint` exists in the shape and is read by nothing, so a config with no `extras.pageCount` at all still counts.
- **Reproduction:** same script, same config:

  ```
  count host: example.org count endpoint: https://amelia-m.goatcounter.com/count
  skip reason for a reader on that host: null
  ```

  and the built `index.html`'s policy still lists `https://amelia-m.goatcounter.com/count`, so the image request goes out.
- **Why it matters:** another drop zone's readers are counted by a third party they were never told about, into an account that is not theirs, mixed with LSPC's figures. The move doc says only "Page views are counted on no host" for the no-address case and lists the endpoint as "not on any page, and unmoved"; it does not say a config with an address sends counts to LSPC's account.
- **Fix:** count only when the config names its own endpoint (`extras.pageCount`), and take the policy's entry from the same value; until row 7 moves, set `PAGE_COUNT_HOST` to null for any config but one that names the endpoint.

### C3. The TAF card gives a false reason for passing over the config's first station

- **Where:** `src/components/TafPanel.tsx:161-166`.
- **State:** any chain whose first station is not the relay's station (every config but LSPC's), when the card shows a later station and the first answered "no TAF". The wording is chosen by `relay` (= `TAF_RELAY_SET`, true in every build), not by whether the relay serves that station. Until this change the first station was always Offutt, so both sentences were true.
- **Reproduction:** a temporary test under `DZ_CONFIG=sdaz` rendering `TafPanel` with `taf.station = 'KPHX'` and `passedOver: [{ station: 'KIWA', none: true }]`:

  ```
  relay=true:  ... Phoenix-Mesa Gateway Airport (KIWA) is nearer, but aviationweather.gov had no TAF for it when this was fetched. Read KIWA’s TAF at aviationweather.gov .
  relay=false: ... Phoenix-Mesa Gateway Airport (KIWA) is nearer, but its TAF is issued by the USAF and the NWS feed this page reads does not carry it.
  ```

  KIWA is asked of api.weather.gov (`fetchTafFrom`: the relay is used only for `STATION`), so the first sentence names a source that was never asked, and the second calls a civil airport's TAF a USAF product. Data health's chip is right for the same state (`passedOverReason` tests `RELAY_STATION`): "KIWA not in the NWS feed".
- **Why it matters:** a pilot reading why the nearest TAF is missing is told something untrue about where it was looked for. Not on the move doc's list of typed copies (its item 6 names "KPMV issues none" and "NE69" on this card, not these two sentences).
- **Fix:** choose the sentence from `passedOverReason`'s own test (is the first station the relay's), and for any other station say only that the NWS feed had no TAF for it.

### C4. `pageText.ts save` does not see the crash screen: a crashed page is saved as a page, exit 0

- **Where:** `scripts/pageText.ts:219-223` (only `pageerror` and the site's own 4xx responses are problems) and `:262`.
- **State:** a render error caught by `ErrorBoundary`, which logs with `console.error` and throws nothing, so no `pageerror` fires.
- **Reproduction:** a scratch copy of the blank build with the Share page's heading replaced by an expression that throws in render (`dist-crash`), then `PAGE_TEXT_PAGES=Share,About ... save`:

  ```
  saved 2 of 2 page loads to .../set-crash (clock 2026-10-31T20:00:00.000Z, zone America/Chicago)
  save exit 0
  --- text ---
  Something went wrong
  The dashboard hit an unexpected error and can’t display right now. ...
  ```
- **Why it matters:** this is the kind of failure the move is most likely to cause (an unguarded read of a missing part throws in render), and the tool that is the contract's proof reports nothing. The doc's "every page renders with no script error" for the other two builds rests on a check that cannot see this. (I grepped my own three saved sets for the crash screen: none.) Two sets that both crashed the same way also compare "the same".
- **Fix:** count "Something went wrong" (or `.crash`) and any `console.error` as a problem, as `scripts/liveSite.ts:196` already does.

### C5. `save` never empties its folder, and a page that fails to load writes nothing, so an earlier run's text stands in for it

- **Where:** `scripts/pageText.ts:190` (`mkdirSync` only) and the `catch` at `:264-265` (a problem line, no file).
- **Reproduction:** a copy of the adversarial build's 72-file set, then a save of the *blank* build's Share page alone into it:

  ```
  saved 1 of 1 page loads to .../set-stale   (save exit 0)
  73 files; jumpers@390.txt line 4 still reads "Tom & Jerry's <b>DZ</b> (YXX) ..."
  compare set-adv set-stale -> differs in share@390 only; the other 70 files "the same"
  ```

  So 70 files from another drop zone's build pass as this run's. The same holds for a page whose `goto` throws (the file from the earlier run stays; `save` exits 1 but `compare` on the folder passes that page), a shorter `PAGE_TEXT_WIDTHS`, or a page dropped from the list.
- **Not reproduced:** a real load failure leaving a stale file; I could not make `goto` throw without changing the script. The mechanism above is the same code path's result.
- **Fix:** refuse a folder that already holds page files, or delete them first, and write a marker for a page that could not be read.

### C6. A station on or beside the field reads "about 0 mi N of the drop zone, not from the field"

- **Where:** `src/components/DashboardDisclaimer.tsx:14`, `SurfaceWindPanel.tsx:170`, `MetarPanel.tsx:57`, `WindsAloftPanel.tsx:229`, `CeilingSkyPanel.tsx:214`; the offset is `src/config/site.ts:254`.
- **State:** a reporting station within half a mile of the reference point (a drop zone on an airport with its own ASOS, which is common). The distance rounds to 0, and for the same point the bearing is `atan2(0, 0)` = 0, printed as "N".
- **Reproduction:** the adversarial build's saved text (`set-adv/jumpers@390.txt`):

  ```
  Observations are from YPAD, about 0 mi N of the drop zone, not from the field; forecasts and winds are gridded to the drop zone.
  OBSERVED at YPAD (0 mi N of the DZ), Sun 6:25 AM, 5 min ago: the latest report, not a forecast.
  O'Hare & Sons <i>Field</i> · ~0 mi N of the DZ
  ```
- **Why it matters:** the banner's standing caveat asserts the reports are "not from the field" when they are, with a made-up direction; the caveat exists so a jumper weighs the gap correctly.
- **Fix:** below half a mile, say the station is at the field (and print no compass point), and drop "not from the field" from the banner in that case.

### C7. A repository address with a trailing slash, or one that is not GitHub's, gives broken links under GitHub's words

- **Where:** `src/config/site.ts:277` (`repoDoc`), `src/domain/citationAnswers.ts:196` (`issueUrl`), `src/components/CitationsPage.tsx:179`, `src/components/sitePages.ts:75`. The shape (`link`) accepts any http(s) address.
- **Reproduction:** `page.repoUrl: "https://gitlab.com/group/project/"`, saved text:

  ```
  The comparison -> https://gitlab.com/group/project//blob/main/docs/nws-gust-archive.md
  Send as a GitHub issue -> https://gitlab.com/group/project//issues/new?title=Citations%20review...
  Source on GitHub -> https://gitlab.com/group/project/
  ```

  LSPC's own two addresses already differ in form (`page.url` ends in a slash, `page.repoUrl` does not), so the trailing slash is an easy thing to type.
- **Why it matters:** the citations page's one way to send an instructor's answers leads to a page that is not a new-issue form.
- **Fix:** strip trailing slashes when reading `repoUrl`, and either require a github.com address in the shape or draw the issue and blob links only for one.

### C8. `pageText.ts`'s file server: a same-prefix sibling folder is readable, and one malformed request ends the run

- **Where:** `scripts/pageText.ts:175-177` (`file.startsWith(dist)` with no separator; `decodeURIComponent` unguarded), `:183` (no `error` handler on `listen`).
- **Reproduction** (curl to 127.0.0.1 while a save ran with `PAGE_TEXT_DIST=<scratch>/dist-adv`):

  ```
  /..%2fdist-adv2/secret.txt      -> sibling-folder-file [200]
  /..%2foutside.txt               -> 404
  /%E0%A4%A                       -> connection dropped; the save died:
      URIError: URI malformed  at scripts/pageText.ts:175   (save exit 1; 6 files of an 18-load run written and left)
  PAGE_TEXT_PORT in use           -> Error: listen EADDRINUSE ... (uncaught, exit 1, the same code as "a page had a problem")
  ```
- **Why it matters:** little on its own (the server listens on 127.0.0.1 for under a minute), but with the default folder `dist` every sibling named `dist-<config>` is served, and the crash leaves a partial set in the folder (C5).
- **Fix:** compare against `dist + path.sep`, answer 400 on a bad escape, and handle `listen`'s error with the script's own message and exit 2.

### C9. A one-feed station's failure names the feed that is never asked

- **Where:** `src/api/iem.ts:66-73`; the log label at `src/hooks/useWeatherData.ts:189`.
- **Reproduction** (temporary test, injected fetches):

  ```
  NWS-only station, NWS down -> IEM: IEM is not one of this station’s feeds; NWS: HTTP 503 from api.weather.gov
  IEM-only station, IEM down -> IEM: HTTP 500 from IEM; NWS: NWS is not one of this station’s feeds
  ```

  That string is Data health's METAR error, and the source log files it under "METAR fetch failed (IEM and NWS)".
- **Why it matters:** small: the move doc's row says a one-feed station names "that feed alone"; on the failure path the other feed is still in the reader's view. Lowest of the confirmed.
- **Fix:** build the message from the feeds the station has.

## Plausible (read only)

### P1. The radar ring is drawn for any radar from georeferencing measured at three sites near 41°N, and the card says it was measured

`src/config/site.ts:201-217`, `src/components/RadarPanel.tsx:81-97`. For KIWA (33.3°N) the ring is drawn and "Stats for nerds" says the image's georeferencing "was measured against county boundaries". It was, for KOAX, KUEX and KDMX. `radarGeo.ts`'s header: "A marker in the wrong place on a weather display is worse than no marker". The move doc notes the gap in passing ("still not measured at that latitude") but it is not on its open list and nothing on the card says so. Not reproduced: settling it needs the KIWA image registered against county lines (docs/open-questions.md has the method), which needs the network. Fix until then: no ring for a radar that is not one of the measured ones, or a line saying the position is not measured for this radar.

### P2. The jump-run image with a GPS point *and* separate landing areas says nothing about the landing areas

`src/components/JumpRunMap.tsx:246-250`. With `gpsPin` set and `isLandingArea` false the key is the GPS branch alone: no ring, and no "The landing areas are not drawn" (that sentence is only in the no-GPS branch). Seen in the adversarial build ("Blue cross: the drop zone’s GPS point, as the maintainer believes it (2026-11-24; ...). Ticks: every 0.1 nautical mile from the cross."). The typed attribution in that sentence is the doc's open item 3; the missing landing-area sentence is not on its list. Listed as plausible because no shipped config has this combination. Fix: add the sentence to the GPS branch when `!dz.isLandingArea`.

### P3. Two unchanged live scripts now put `undefined` into a request, and ask NWS under the wrong id

`scripts/surfaceWindCompare.live.ts:172` and `scripts/usairnetCompare.live.ts:82-86` build `currents.json?station=${iemId}&network=${iemNetwork}` from fields that are now optional (a template string takes `undefined` without a type error, so `npm run typecheck` passes), and both ask `api.weather.gov/stations/${station.id}` rather than `nwsId`, whatever feeds the config lists. Each says it fetches "the METAR as the dashboard picks it"; for a one-feed station it no longer does. Not run: they are network scripts. Check: run either under `DZ_CONFIG=blank` and read the first request's address. Fix: one shared helper that takes the station's feeds, as `fetchObservation` does.

### P4. `scripts/shareQr.ts` under another config overwrites the one rows file every config's build draws

`scripts/shareQr.ts:19,26`. The guard added is for a missing address only. Run with `DZ_CONFIG` naming a config that has an address, it rewrites `src/config/shareQrRows.ts`, after which LSPC's build draws the other drop zone's code (C1 the other way round; LSPC's test would then fail, which is the only thing that would catch it). Not run, since it writes a tracked file.

### P5. An address with a query or a fragment breaks the scan tag, and the printed address drops it

`src/config/share.ts:16` appends `?ref=qr` to whatever `page.url` is (`https://x.org/?dz=eloy` becomes `...?dz=eloy?ref=qr`; with a `#` the tag never reaches the server), and `SharePage.tsx:84-85` prints origin and path only. The shape accepts both. Check: a config with such an address and the Share page's text. Fix: build the tagged address with `URL.searchParams`, or refuse a query or fragment in the shape.

### P6. `compare` leaves out `_other-hosts.txt`, so a card that starts asking a live host in the fixture build is not a difference

`scripts/pageText.ts:150-152`. Which hosts a page asks is one of the things a config move changes (the doc relies on "No request to IEM" for an empty nearby list), and a new *refused* request leaves no trace in the page's text. Also: on the long Jumpers page the lazy jump-run and sectional tiles are never requested at all (my `_other-hosts.txt` lists `basemap.nationalmap.gov` for "Trial Aloft" and not for "Jumpers"), so the header's "a lazily loaded image is asked for ... on every run" holds only near the top and the foot of a page; the images' addresses are still saved. Fix: compare the hosts file too, and scroll in steps.

### P7. Hour labels drop the half hour in a half-hour zone

Not this diff's code (`src/domain/localClock.ts:76`, `shortHour`), but newly reachable: the zone was a typed constant and is now any IANA zone the shape accepts. Seen in the adversarial build (`Australia/Adelaide`, clock 06:30 local): the Forecast flag reads "6am–6pm, to 22 kt" and the hourly chart's ticks "6am 9am 12pm" for hours that begin on the half hour, beside "Valid 6:30 AM local" on the Winds aloft card. Plausible rather than confirmed as a bug that matters, since, as far as I know (from memory, not checked), every zone NWS forecasts for is on the whole hour.

## Nits

1. `src/config/site.ts:79`: the comment still names `DATA_SOURCES.awcTafPrimary`, which this change renamed to `AWC_TAF_PRIMARY`.
2. `src/config/sources.ts:292`: the public-field note reads "The entry for <drop zone's name> (<id>)", but the Chart Supplement entry is the airport's, not the drop zone's (saved text: "The entry for Tom & Jerry's <b>DZ</b> (YXX).").
3. Station and field identifiers are free text in the shape and go into several addresses unencoded (`sources.ts:57,65,86,300-340`); `fetchIemCurrent` and `fetchLatestObservation` do encode them.
4. `scripts/pageText.ts:165-167`: a misspelt name in `PAGE_TEXT_PAGES` is dropped in silence as long as one other name matches.
5. `scripts/pageText.ts`: nothing ties the `DZ_CONFIG` given to `save` to the config the build was made for. I saved the Arizona build with the browser in Chicago's zone and in Phoenix's and `compare` printed "the same: 36 files in both sets", so at the default clock nothing on a page follows the browser's zone; a clock nearer a date line was not tried.
6. `src/domain/radarGeo.ts:68`: `lon - radar.lon` does not wrap at the antimeridian, so a radar there (Guam, the western Aleutians) would lose its ring. Read only.

## Already in the move doc, seen again here, not counted

- The jump-run key prints LSPC's attribution for any config's GPS point (open item 3). Seen: the adversarial config's point, given as "someone else, 2026-01-01", printed as "as the maintainer believes it (2026-11-24; not confirmed against a pilot’s GPS)".
- "KPMV issues none ... NE69" on the TAF card, "Plattsmouth (...)" in the Chart Supplement note for a private field (`{"ident":"KP08","note":"Plattsmouth (KP08), the nearest public airport; 9AZ9 is private-use and has no entry."}`), "Nebraska ASOS", `state=NE`, "NOTAMs for KPMV" (open item 6).
- The club citation's empty address on a build with no repository (open item 5): `LSPC Waivered Wind Limits -> ` in the blank build's saved Citations page.
- The feeds' order is not read (open item 7). The relay, the count endpoint in the policy, the base path and the storage keys are LSPC's on every build (open item 10); C2 is what the count endpoint does once a config has an address, which the doc does not say.
- The Arizona fixture build's TAF row is an error because the fixture is LSPC's (its "walk was wrong" item 4).

## Outside the diff, seen in passing

`src/components/CeilingSkyDays.tsx:120-121` prints a ceiling unrounded in each slot's spoken label: "NWS ceiling 4,501.312 ft", "NWS ceiling 7,998.688 ft" (saved `labels` section, every build). The file is not in this diff. Whether live NWS data shows it too was not checked: the fixture's heights are in metres that do not convert to whole feet.

## Read and found sound

- **LSPC is unchanged where a page comparison on fixtures cannot see.** I imported the starting commit's `site.ts` and `dzLinks.ts` beside the new ones under tsx and compared every export: `SITE` equal apart from the four added fields (`fieldUse`, `town`, `isLandingArea`, `nwsId`), and `DZ_ON_RADAR_IMAGE`, `METAR_STATION_OFFSET`, the nearby list and network, both addresses, `repoDoc`, `offsetFromDz` and `DZ_LINKS` equal. `pointsUrl` gives LSPC's four-decimal point the same address as before.
- **The gates:** `npm test` (115 files, 1,816 tests), `npm run typecheck` and `npm run lint` pass in the worktree.
- **No hook is called conditionally.** `TafPanel` moved `useNow` above its new early return; `RadarPanel`, `NearbyMetarsPanel` and `SharePage` return early only after their hooks (or have none). `App`'s `provenance` memo reads only constants beside `snapshot`.
- **Nothing at module load throws for a valid config.** `new URL(SITE_URL)` is guarded and the shape's `link` already requires a parseable address; `OBSERVATION_SOURCES[0]` is never missing because the shape requires a feed and requires a network for IEM; `AWC_TAF_PRIMARY`, `RADAR_SOURCE` and `DZ_ON_RADAR_IMAGE` are guarded.
- **The fetch hook with no TAF chain:** no request, the status row never pending, the Refresh button not held (`ROWS` and `sourcesFetched` agree), `Promise.allSettled` still settles.
- **Names with an apostrophe, an ampersand and angle brackets** print as text everywhere I looked (header, cards, labels, the "At the DZ" link), never as markup.
- **The built script** for the adversarial config holds no "a misspelling" (the shape's descriptions), no `getBuiltinModule`, no "Weeping Water" and no club link; it does hold LSPC's count endpoint and relay address (C2, and the doc's item 10).
- **`compare`'s exit codes:** 1 for a difference, 2 for an empty set, a missing folder or a file given as a folder, 0 for a set against itself. `diffLines`, `tidyText` and `pageTextName` read correctly; the line numbers are each side's own.
- **Import order** between `dz/index.ts` and `site.ts`: `DZ` is a plain import with no cycle, defined by `define` under Vite and Vitest and read from disk under tsx. The relay imports nothing under `src/config/dz`, and the live-site workflow's `cd` is in an earlier step than the one that runs the script.
- **No saved page of the three builds** (adversarial, Arizona, blank) prints "undefined", "NaN" or "[object", and none is the crash screen.

## Not got to

- The live paths under another config (a real one-feed station, a real five-decimal point, a real KIWA TAF): no network was used.
- `scripts/liveSite.ts` against the other configs' builds (the doc's open item 9), and the 320 px width.
- `tests/dzConfigLspc.test.ts`, `tests/dzValuesSdaz.test.ts` and `tests/pageText.test.ts` were not read for tests that cannot fail; `tests/dzSite.test.ts` and `tests/dzValuesBlank.test.ts` were read and nothing in them looked vacuous, but I broke no code to prove any of them can fail.
- A zone without daylight saving beyond the Arizona build's render (times read correctly there), a fixed clock near local midnight, and a build served under a base path other than `/`.
- Whether GitHub itself tolerates the doubled slash of C7; the gitlab address fails either way.
- `PLAYWRIGHT_MODULE` given as a Windows drive path to `import()`: not checkable here.
