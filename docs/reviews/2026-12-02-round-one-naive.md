# Naive-reader review of the drop zone config work (`b8420ba..HEAD`, tip `3376878`)

Written 2026-12-02 (about 02:00Z) by a review agent (Claude Code) reading as a newcomer, in the worktree `review-naive`. Read-only: no tracked file changed, nothing committed. Three hats: **[1]** an operator or jumper at another drop zone, **[2]** a developer handed the branch, **[3]** a Skydive Arizona jumper reading `src/config/dz/sdaz.json` and the SDAZ notes as page text. "Checked" means I ran it or worked it out here; "impression" means I only read it. What I did not read or run is listed at the foot.

Counts: 13 findings under hat 1, 13 under hat 2, 10 under hat 3.

## Hat 1: someone at another drop zone who wants their own page

### What I did

I made up "Prairie Wind Skydiving" at 38.2512, -98.0534 (rural Kansas) with a second landing area, followed `docs/dz-setup-lookup.md` and `docs/dz-config-shape.md` and nothing else, ran the setup tool once, wrote a config on paper, and piped it through `parseDzConfig` (no file written).

The tool ran: `npx tsx scripts/dzSetup.ts --lat 38.2512 --lon -98.0534 --name "Prairie Wind Skydiving" --pin "Student field:38.2530,-98.0510" --out /dev/null`, exit 0, "All 13 answered", only the three allowed hosts.

The config I ended with, each `?` a guess explained in the findings below:

```json
{
  "schema": 1,
  "site": {
    "name": "Prairie Wind Skydiving", "shortName": "PWS", "town": "Nickerson, KS",
    "timeZone": "America/Chicago",
    "referencePoint": { "lat": 38.2512, "lon": -98.0534, "elevation": { "ft": 1672 } },
    "landingAreas": [ { "name": "Main field ?", "lat": 38.2512, "lon": -98.0534 }, { "name": "Student field", "lat": 38.2530, "lon": -98.0510 } ]
  },
  "stations": {
    "reporting": { "id": "KLYO", "name": "Lyons-Rice County Municipal Airport ?", "lat": "?", "lon": "?", "elevationFt": "1700 or 1692 ?",
      "feeds": [ { "feed": "iem", "id": "LYO", "network": "KS_ASOS" }, { "feed": "nws", "id": "KLYO" } ],
      "reportInterval": { "minutes": "20 ?" } },
    "taf": { "stations": [ { "id": "KHUT", "name": "?", "lat": "?", "lon": "?", "nwsProductLocation": "HUT ?" } ] },
    "radar": { "id": "KICT", "name": "Wichita ?", "lat": "?", "lon": "?" }
  },
  "jumping": { "exitAltitudes": { "highest": { "ftAgl": 10500 }, "hopAndPop": { "ftAgl": 3500 } }, "aircraft": [ { "type": "Cessna 182" } ] }
}
```

Left out because the shape could not hold them or I could not tell how: my wind policy (in knots, for students and for licensed jumpers under 100 jumps, on a sign with no web address), my hazards (briefed, not published), the round-reserve fact, and every `page` field.

### 1.1 No document is written for a drop zone

- Where: `docs/dz-setup-lookup.md` line 3; `docs/dz-config-shape.md` line 3; `README.md` (unchanged).
- Expected: a page saying what this is, what I supply and what I get. Found: the two documents I was pointed to open "Lane C of docs/dz-build-brief-2026-12-02.md: the template plan's setup command, as far as it stands on its own" and "Written 2026-12-02 for phase 1 of `docs/task-contract-dz-config.md` (lane A of ...)". The README still describes only LSPC's page.
- Why it blocks: "lane", "phase 1", "scope row", "the walk", "the moves" are defined in three other planning documents. The only plain statement of the goal is in `docs/dz-template-plan.md` ("A DZ clicks 'Use this template', fills in one configuration file ..."), which describes files and commands that do not exist (finding 2.3).
- Sure: checked (searched README and CLAUDE.md for the new file names: no hit).

### 1.2 What I would get today is nothing, and only a developer's sentence says so

- Where: `docs/dz-config-shape.md` line 3 and line 27.
- Found: "Nothing in the app reads a config yet" and "builds for `sdaz` and `blank` come out the same as LSPC's, file for file".
- Why it misleads: a reader who follows "`DZ_CONFIG=sdaz npm run build`" (line 19) gets LSPC's Nebraska page under their own build and no message that their config was ignored. The setup document does not say this at all.
- Sure: impression for the build (not run); the sentences are quoted.

### 1.3 I could not tell whether another drop zone may use this at all

- Where: `LICENSE` (MIT), `docs/licence-notice-draft.md` lines 11 to 15, `docs/dz-template-plan.md` "Non-goals" and decision 13, `.agents/project-profile.md` line 7.
- Found: the draft notice says everything added here "is not licensed for use, copying, modification or distribution by anyone else"; `LICENSE` still says MIT; the profile says "public ... MIT licensed"; the plan says a commercial drop zone "plausibly falls outside" Open-Meteo's free terms and leaves it as an open decision.
- Why it blocks: an operator of a business cannot tell from any document whether they may run a copy, or whether the winds would be lawful for them to show.
- Sure: checked that the three statements coexist; which one governs is not stated.

### 1.4 There is no starter config; the "blank" one is LSPC's place under a made-up name

- Where: `src/config/dz/blank.json`; `docs/dz-config-shape.md` line 65.
- Expected: a file to copy. Found: "Sample Drop Zone" at 40.8703, -96.1085 with station KPMV and `America/Chicago`. The shape document says it is "a stand-in for walking the cards against a sparse config, not a drop zone".
- Why it misleads: it is the only required-fields-only example, so it is what a newcomer copies; change the name and forget the station and the page reports Nebraska's wind under the new name, and the check passes (finding 1.12).
- Sure: checked (file read). It is listed as waiting on the maintainer in `docs/open-questions.md`, item 1 of the config list.

### 1.5 Running the tool: what I need first is not said

- Where: `docs/dz-setup-lookup.md` line 7.
- Found: "(in the sandbox, with `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt` before it)". Nothing says a clone, Node and an install are needed, or what "the sandbox" is. The script's own header does say "elsewhere leave them out".
- Also: the sample command writes `dz-setup.json` at the repository's root, which `.gitignore` does not list.
- Sure: checked (ran it; read `.gitignore`).

### 1.6 The tool's output does not say which config field each thing fills, and some required fields are not in it

- Where: `docs/dz-setup-lookup.md` "What the rule lists"; `src/domain/dzSetup.ts` `RadarSite`, `StationCandidate`.
- Expected: after the tool, enough to fill `stations`. Found, field by field: a station's `lat` and `lon` are not in the printed table (they are in the JSON only, which the document does not say); the radar's `lat` and `lon`, required by the shape, are in neither (the `RadarSite` type has no position); `elevationFt` is printed twice ("1,700 ft | 1,692 ft") and nothing says which to type; names come as the feed has them ("MCPHERSON", "ELLSWORTH") where the shape asks for the name "as the Current conditions card spells it out"; no row is marked as a default, though `docs/dz-template-plan.md` says "The nearest reporting station is the default".
- Why it blocks: I could not complete `stations.reporting`, `stations.taf` or `stations.radar` from the two documents and the tool.
- Sure: checked (ran it; read the types). The lookup document does say it "chooses nothing".

### 1.7 The printed table is readable in outline and not in detail by someone who is not a programmer

- Where: the tool's output (my run of 2026-12-02 01:56Z).
- Readable: the section headings, distances and bearings, the elevation differences, the closing "HOW TO READ THIS", and "Nothing here says which station to use: that is the drop zone's choice".
- Not readable without help, each seen in the run: "NWS TAF: yes, KICT 12-01 23:23Z" on Hutchinson's and Salina's rows reads as "its TAF is Wichita airport's" (KICT is also a station in the same table; I take it to be the issuing office, which nothing says); "KS_ASOS as LYO"; "NWS: NonFedAWOS; IEM: AWOS" and "ASOS-HFM"; "Tenths temp (T)"; "IEM TAF mark"; "12-02 01:15Z, no text, wind". "HOW EACH REPORTS" lists eight stations where the table above it lists five, with no word on why three more appear. Great Bend shows "Sky group 17 of 49" beside 48 of 48 for its neighbours and I could not tell whether that is a fault of the station, of the day or of the count. Lines run to about 190 characters, so they wrap in an ordinary terminal. In the sandbox four "EnvHttpProxyAgent is experimental" warnings print before the first line.
- Sure: checked (ran it).

### 1.8 With more than one landing area, does the reference point's own area go in the list?

- Where: `docs/dz-config-shape.md` lines 50 and 89.
- Found: "The landing areas as named pins, where they are not the reference point itself. Left out, the reference point is the one landing area." SDAZ's reference point is "not a landing area"; LSPC's is the landing area.
- Why I guessed: my main field is the reference point and I have a second field. Listing only the second might drop the first from the picture; listing both draws the reference point twice. No sentence covers the case. The check accepted both.
- Sure: checked that both validate; what a page would draw is not built.

### 1.9 How much measuring makes a `reportInterval`

- Where: `docs/dz-config-shape.md` line 114 ("measured, never assumed"); `docs/dz-template-plan.md` setup step 5 (30 days); the tool (48 hours); `sdaz.json` lines 72 to 77.
- Found: the tool gave "20 min (139 of 143)" for my station over 48 hours. The plan asks for thirty days and leaves the interval out when "the share is low or some hours have no reports", with no figure for "low". SDAZ's config types 20 from two days with a caveat.
- Why I guessed: I could not tell whether to type 20, and for an hourly station ("60 min (47 of 47)") the plan says the line "would wait two hours".
- Sure: impression.

### 1.10 The `limits` shape cannot hold a policy unlike LSPC's

- Where: `docs/dz-config-shape.md` lines 152 to 169 and 285.
- Checked against the validator with my made-up policy: a tier in knots fails ("`limits.windTiers.tiers[0].windKt`: not a field this config has (a misspelling?)"), since only `windMph` exists (the document admits this under "Left for later"); `binds` takes one of "student" or "licensed", so a policy with a tier for each cannot be written; `citation.url` is required, so a sign on a hangar wall with no web address cannot be cited (LSPC's points at a document in its own repository); the form of a tier `id` ("The tier's id in browser storage and in a profile id") is not described, only shown in LSPC's file as `waiver:0-5`.
- Sure: checked (three validator runs).

### 1.11 A dated fact is "the clause a card completes", and the sentence it completes is not shown

- Where: `docs/dz-config-shape.md` lines 177 and 286.
- Found: `claim` is "The fact, as the clause a card completes: lower case first, no full stop", and "What follows from a dated fact ('so it binds no student here') stays in the code".
- Why it misleads: I could not tell what happens if my fact is the other way round. "two student rigs carry a round reserve" validates; if the code then appends "so it binds no student here", the page states the opposite of the truth. I looked at the shape document and LSPC's file; nothing says the claim must have one sense.
- Sure: checked that it validates; the consequence is my reading of the "Left for later" line, not a render.

### 1.12 The check stops at the first fault and passes the slips a typist makes

- Where: `src/config/dz/shape.ts` through `parseDzConfig`; `docs/dz-config-shape.md` line 21.
- Checked: my first paper config needed five rounds, one fault a round (a missing date, the knots field, the citation's address, the hazards' address, an empty `links`). These passed without a word: a longitude typed positive (98.0534), a reporting station 900 miles from the point (KP08 under a Kansas point), and an elevation of 510 where feet were meant.
- Why it matters: the messages themselves are clear to a non-programmer, but the document's "a config at fault stops the build" reads as more protection than there is.
- Sure: checked.

### 1.13 `hazards`, `source` and `page`: three places I had no way to fill

- `hazards.url` is required (line 185), so hazards that are briefed and not published cannot be entered; and `cases[].quote` is "the case as the document heads it", so only headings go in (see 3.2).
- `source`: when I am the source, what do I write? LSPC's file writes "the maintainer"; the brief forbids a private person's name. Nothing says.
- `page.url`, `page.repoUrl`, `page.storagePrefix` (lines 197 to 199): I have no address until something is deployed, and the plan says elsewhere these come "from the workflow, not the config". How an instance is made is given three ways: "clicks 'Use this template'" (plan, Goal), "the template is to be forked and customised" (plan, "For the maintainer"), and decision 12, still open.
- Sure: impression, except the required `url`, which the validator confirmed.

## Hat 2: a developer handed this branch

### 2.1 Nothing a newcomer opens first points at the work

- Where: `README.md`, `CLAUDE.md`, `.agents/project-profile.md` (none in the diff).
- Found: no mention of `src/config/dz/`, `DZ_CONFIG`, the brief, or that this is a private copy. CLAUDE.md still says "`main` deploys to GitHub Pages on push"; the profile says "public ... MIT licensed"; the brief says "This repository is private and takes changes from lspc-weather one way. Nothing made here goes to lspc-weather".
- Why it misleads: the one rule a newcomer must not break (nothing flows back to the public repository) is in the brief and in a 3,655-word paragraph of `docs/open-questions.md` (line 484), and the standing-context file says the opposite kind of repository.
- The best starting point I found is `docs/open-questions.md` line 12, "The config build, round one"; nothing names it as such.
- Sure: checked by search.

### 2.2 Status lines that are no longer true

- `docs/dz-template-plan.md` line 3: "Nothing here is built."
- `docs/task-contract-dz-config.md` line 3: "Nothing in it has started: phase 1 begins when she starts a fresh session on it".
- `docs/dz-config-walk.md` line 8: "No SDAZ config exists in this worktree (lane A is writing it)"; line 9: "Lane A's types were not read". Its "Under SDAZ" column therefore predicts six nearby stations where `sdaz.json` has two.
- `docs/sdaz-handoff-2026-12-01.md` line 3: the survey documents are "on the branch `archive/lspc-weather-working-2026-12-01` until they are brought onto `main`"; they are in this tree.
- `docs/open-questions.md` line 484: the private repository's "name is left out of this public file", in the private copy.
- Sure: checked.

### 2.3 The plan's names are not the built names, and the plan is not marked

| Thing | `docs/dz-template-plan.md` | Built |
|---|---|---|
| Config file | `dz.config.json` and `dz.derived.json` at the root | `src/config/dz/<name>.json` chosen by `DZ_CONFIG`; no derived file |
| Setup command | `npm run setup`, "runs under Vitest, not `tsx`" | `npx tsx scripts/dzSetup.ts`; `package.json` has no `setup` script |
| Setup fixtures | `tests/fixtures/setup/` | `tests/fixtures/dzSetup/` |
| Field identifier | `icao`, "or null" | `site.airport.id`; `null` fails the check |
| Exit altitudes | `{ highest, lowest }` | `highest`, `usual`, `hopAndPop`, `windsTableFold`; no `lowest`, on which the plan's visibility-row rule turns |
| GPS point, interval | `gpsPin`, `reportIntervalMin` | `site.gpsPoint`, `stations.reporting.reportInterval.minutes` |
| Point's decimals | "four decimals" | SDAZ's has five; LSPC's note says the endpoint "refuses more", the shape document says "redirected" (301) |
| Station counts | "12 stations, 24 hours, 150 mi, three TAF stations" in the steps | five and five, overridden by a "Settled" paragraph after the steps |
| Elevation | "elevation with source and date" | `source` and `date` optional; LSPC's has neither |

The contract's acceptance 3 says a blank config "prints 'not set' where the plan's table says"; the plan's table never uses those words. Sure: checked.

### 2.4 Five numbering schemes with no map between them

The plan has phases 1 to 7; the contract has phases 1 to 3 (all inside the plan's phase 3) and scope rows 1 to 7; the brief has lanes A to D in rounds one and two; the walk has steps 1 to 10. `src/config/dz/index.ts` cites "phase 2" and the shape document "phase 1" and "lane A" in one sentence. I could follow it only after reading all four. Sure: impression.

### 2.5 The brief contradicts itself on round two, and the order of moves is stated two ways

- `docs/dz-build-brief-2026-12-02.md`: "Lane D (round two)" makes `site.ts` read the config; the last section, "What is not in this round", lists "Moving any card behind the config (the contract's phase 2), which waits for lanes A and B to be read". Whether "this round" means the brief or round one is not said.
- `docs/open-questions.md`, walk item 8: "The contract's order stands until she says"; the paragraph above it dispatches rows 1, 2 and 5 together, which is the walk's order and not the contract's (5 ahead of 3 and 4).
- Whether lane D is done, running or mine to start: only "Round two, dispatched 2026-12-02 on `claude/dz-values`" says, and that branch is outside the range under review.
- Sure: checked the wording; the state of `claude/dz-values` not looked at.

### 2.6 Who asks first, and who merges

- Contract: phase 1's session "asks her before it writes a file" and "waits for her yes"; phases are "each its own pull request ... then merge under the 2026-11-25 delegation".
- Brief: "start building as much as you can without further input", and it says it replaces only the one-session-at-a-time rule: "nothing else in it changes".
- `docs/open-questions.md` line 15: "every merge waits for her".
- Sure: checked the three sentences; which governs the next move is not stated.

### 2.7 Settled or provisional: the same values are both

- Reference point: the survey says "settled 2026-11-30 (the maintainer: 'use the middle point as the reference')"; the handoff reopens it (Deferred 3); the brief lists it under choices that are "not the maintainer's decision" with the words "as settled 2026-11-30"; `sdaz.json` gives `"source": "the maintainer: ..."` and, on the same object, `"note": "provisional, not yet the maintainer's choice"`.
- Landing-area pins: `source` "confirmed by the maintainer on 2026-11-30", `note` provisional.
- Highest exit: the handoff says "This settles the highest exit altitude and its datum"; the config marks `exitAltitudes` provisional.
- Why it matters: the one search the config promises ("so one search finds them all") returns values the maintainer already chose, so the list of what waits on her is longer than it is.
- Sure: checked.

### 2.8 Figures that differ between documents for the same thing

| What | One figure | Another | Where |
|---|---|---|---|
| KP08 from SDAZ's point | 12.9 mi | 12.7 mi | survey, handoff, brief (lane C acceptance 1), walk ("About 13 mi"), `tests/dzConfigSdaz.test.ts:166` against lookup document item 2 and open-questions |
| KCGZ | 14.4 mi (survey, first table) and 14.6 mi (survey's later tables, handoff, brief) | 15.0 mi | lookup document |
| KIWA's TAF | 35.4 mi (survey, first table) | 34.8 mi (survey, later tables; the test) | same document, no word on why |
| Fifth reporting station | KCHD | KAVQ | survey, walk against lookup document |
| How far the survey's point was from the reference point | "about 0.3 mi west of the reference point" (walk line 8), "0.3 mi away" (test comment) | 0.44 mi west-north-west | lookup document. By my arithmetic 0.44 mi; the survey's "0.3 mi" is from the Northwest area, not the reference point |
| NWS grid cell | PSR 173,27, "in the same NWS grid cell (not re-run)" | PSR 174,27 | survey against lookup and shape documents |
| Browser-storage keys named `lspc:` | eleven (plan; shape document line 287) | twelve (walk; open-questions) | the walk's command gives 12 at HEAD |
| Site-specific lines | 423 in 114 files | 424 in 113 | plan and contract against walk (a recount, explained) |
| KP08's elevation | 1,553 ft | 1,574 ft | IEM against the NWS API; the config took IEM's |
| KCGZ's reports in two days | 47 | 48 | handoff against lookup document item 7 (read about twenty minutes apart) |
| TAF location codes | 706 | 705 | plan step 6 against survey (and my run) |
| USGS at LSPC's point | 1,182 ft in the app | 1,165 ft | lookup document item 6 |

The brief's lane C acceptance 1 ("reproduces the survey's table (KP08 12.9 mi, KCGZ 14.6 mi ...)") cannot be met as written, and the SDAZ test holds the config to the superseded 12.9 with half a mile of slack. The reason is given in the lookup document; the brief and the test comment were not brought into line. Sure: checked each figure in the file named; the 0.44 worked by hand.

### 2.9 What waits on the maintainer is in six places, and the open list does not hold all of it

- Places: `docs/open-questions.md` (three "Waiting on her" lists, 18 items), the handoff's "Deferred, for the maintainer" (9), the plan's decisions (20), the lookup document's "Not done, and assumed" (9), the shape document's "Left for later" (10) and "Found on the way" (4), the licence draft (3).
- The lookup document says its items "are to be carried there" and the shape document "Each is on the list in the lane's report". Not in the round-one section of the open list (searched lines 12 to 54): whether the swoop pond gets a pin and whether the reference point stays the middle of the three (handoff 3 and 4); that "the move of scope row 1 has to round the point before it asks, or the config's point has to be cut to four" (shape document, an action); USGS's terms unread and its datum unprinted; a state with no station in the NWS list being missed without `--states`; the per-landing-area elevations; the relay's station file.
- Sure: checked by search of that section; an item may be worded in a way my search missed.

### 2.10 The contract overstates the aircraft research

- Where: `docs/task-contract-dz-config.md` line 34; `sdaz.json` lines 126 and 132.
- Found: "no published jump-run airspeed exists for the Twin Otter or the Skyvan"; the config's notes say "none was found for the type in a flight manual or on an operator's page". The research note says no such document "was opened" and that "Skydive Arizona's own site, Skydive Mag, Wikipedia, dropzone.com and every manufacturer and drop zone site failed to resolve".
- Why it misleads: "exists" closes a question the research left open.
- Sure: checked.

### 2.11 "First" fault is not quite the order of the list

`docs/dz-config-shape.md` line 21: "'First' is the order of the list below". With an airspeed lacking both `source` and `date`, the check names `date`; the list has `source` first. Small, but a test or a reader relying on the sentence would be wrong. Sure: checked.

### 2.12 A full name where the brief says there is none

The brief: "The maintainer's name appears only in the credit line the contract gives." `docs/licence-notice-draft.md` line 11 carries it in the proposed copyright line, and the pasted handoff note uses her first name throughout. `docs/open-questions.md` says "the maintainer's full name is in no added file" of the config lane only. Sure: checked.

### 2.13 Two documents in the diff are not about this work, and one very long paragraph holds its key decision

- `docs/lspc-weather-pr-edit-history-to-delete.md` is a to-do addressed to "you" about another repository's pull requests; nothing says why it is here or whether it is done.
- `docs/open-questions.md` is 32,687 words; CLAUDE.md says it was cut to 15,000 on 2026-11-20 and "An entry that outgrows a screen is the sign to condense it". The decision that this copy is private and one-way is inside the 3,655-word paragraph at line 484.
- Sure: checked the counts.

## Hat 3: a Skydive Arizona jumper reading the config and notes as page text

### 3.1 The North Landing Area is drawn with no rule beside it

- Where: `sdaz.json` lines 24 to 39; `tests/dzConfigSdaz.test.ts:209`; `docs/dz-config-shape.md` lines 93 and 290.
- Found: only the Tunnel area has a `restriction`. The drop zone's own documents, quoted in this branch, say "You must have a minimum of 100 jumps to land in the North Landing Area" and under 100 jumps "you must land in the South Landing Area". The test holds it so: "The tunnel area carries the drop zone's restriction; the others none."
- Why it would be misread: the shape document gives the reason for the field as "so a restricted area is never drawn as one a visitor may plan on". One pin carrying a rule makes the two beside it read as having none, which for a visitor with 60 jumps is the wrong field. The shape document lists this under "Left for later"; a page reader would not see that list.
- Sure: checked.

### 3.2 The hazards are five headings with no hazard in them, and two read as where to land

- Where: `sdaz.json` lines 157 to 170.
- Found: the cases are "All wind conditions", "With light or calm winds, or direct cross wind in the North Landing Area", "With winds from the south or southwest in the North and South Landing Areas", and so on. What the document says under each (overshooting to the west, "heavy turbulence downwind of buildings and trees", crossing patterns, the under-100-jumps rule) is not carried.
- Why it would be misread: as a standing note with "the reader matches them to the observed wind", a jumper matches today's wind to a heading and learns nothing; and "With winds from the south or southwest in the North and South Landing Areas" reads as which areas are used in that wind, not as a warning.
- Sure: checked the config; that the page would print the headings alone is the shape document's description, not a render. I did not open the PDF.

### 3.3 Four caveats sit in `note`, which the app never shows

- Where: `sdaz.json`; `docs/dz-config-shape.md` line 25 ("a note is for the reader of the file, so none can be printed by a card").
- Found in notes only: that the DC-3 and Beech-18 are "For special events" and the Huey is "Not on the Aircraft Policies page" (the list would show five aircraft as the drop zone's, alike); that the "Online waiver" link was "Not opened, so whether it is the drop zone's waiver or the gear store's is not read"; that "the drop zone posts its jump run's direction and ground speed on its own Daily Conditions board"; that the NWS feed once answered for KP08 "with no decoded wind speed".
- Why it matters: each changes how a reader should take the value beside it, and the shape has `caveat` for exactly that.
- Sure: checked.

### 3.4 `source` and `caveat` strings that may be printed are written for the developers

- Where: `sdaz.json` lines 19, 28, 74, 76, 148; `docs/dz-config-shape.md` line 31 ("which the page may print").
- Found: "the maintainer" as the source of SDAZ's facts (on an SDAZ page that reads as someone at the drop zone); "the maintainer, of the Christmas boogie" for the Huey, where the handoff says it was read from the drop zone's event page in her screenshot; "docs/sdaz-handoff-2026-12-01.md, Deferred 1"; "Measured over two days, where the template plan asks for thirty."
- Sure: checked the strings; whether a card prints them is not built.

### 3.5 `date` is the day read, so a 2014 rule would print with a December 2026 date

- Where: `sdaz.json` lines 48 and 160; shape document line 95 ("The day it was said or read").
- Found: the tunnel restriction is dated 2026-12-01 and the hazards 2026-12-02; that the documents are from 2014 is in `caveat`, which the page "may print".
- Why it would be misread: "Skydive Arizona, Known Landing Hazards, 2026-12-02" reads as a current document. Nothing requires the caveat to be shown with it.
- Sure: checked the fields; the printing is the shape document's "may".

### 3.6 The caveat states an inference as observed, and gives an authority the drop zone did not state

- Where: `sdaz.json` lines 49 and 161.
- Found: "Skydive Arizona's site links it as current. The briefing on the day is the authority." The handoff's own finding is narrower ("current by the site's own presentation ..., unrevised since 2014"), and the wind-limits note says "Assumed current because the live licensed-jumper page links them; not confirmed". "The briefing ... is the authority" comes from the maintainer's planning note, not from a page of the drop zone's.
- Sure: checked against the three documents.

### 3.7 "No wind limit" is stated more firmly in the notes than the lookup supports

- Where: the wind-limits note ("Answer in one paragraph: No."); handoff line 31 ("**No wind limit for SDAZ.** ... USPA's student limit (BSR 2-1 H) ... applies as it does now"); brief ("SDAZ's wind limits: none."); open-questions ("SDAZ publishes no wind limit of its own").
- Found in the same lookup: most pages were searched by keyword and not read; "whether a student or tandem wind limit is posted on site (a conditions board, a safety kiosk) or a USPA waiver is held can only be answered by the drop zone"; that students fall under the USPA figure "is an inference"; AXIS's own site unread.
- The config itself is careful (`limits` holds nothing, `nonePosted` absent, and the test says "no statement from the drop zone that it has none"). The risk is the next writer: `nonePosted` with `"source": "nobody found one"` passes the check, and with it "a card [may] say the drop zone has none".
- Why it would be misread: a page that says the drop zone posts no limit, at a field with a Daily Conditions board nobody here has seen, reads as fine to jump.
- Sure: checked (the validator run included).

### 3.8 The restricted area's pin was matched by eye

- Where: `sdaz.json` line 51; handoff "Assumed" 1.
- Found: the pin the survey called East is taken to be the Tunnel Landing Area "matched by eye on the map". The `name`, which the shape calls "The drop zone's own name for it", is stated plainly.
- Why it matters: if the match is wrong, the "do not land here" words sit on the wrong rectangle and the restricted one is drawn bare.
- Sure: impression; the image in `docs/img/` makes the match plausible (the rectangle is beside the tunnel building) and I could not check it against the drop zone's map.

### 3.9 The jump-run picture would be centred on a point that is no landing area, at a drop zone that says not to self-spot

- Where: `sdaz.json` lines 9 to 22; shape document line 51 ("No `site.gpsPoint`: the jump-run image is centred on the reference point and says so").
- Found: the reference point is "the middle of the three landing areas, a point for reading data and not a landing area", 600 to 850 ft from each by the survey; the handoff quotes the drop zone: "Exit on the green (do not self-spot for location)" and says the card "has to say the board and the GPS come first". No field carries that; it is open item 6 of the walk's list.
- Sure: impression (not built).

### 3.10 The station's values are stated more firmly than they were measured

- Where: `sdaz.json` lines 58 to 81.
- Found: `reportInterval.minutes: 20` from two days (the "reports overdue" line rests on it); `elevationFt: 1553` where the other feed says 1,574; and the test that holds its position allows anything from 12.4 to 13.4 mi. Each is noted somewhere in the file, the first as a printable caveat in developers' words (3.4), the second in a hidden note.
- Sure: checked.

## Questions a newcomer would most want answered that no document answers

1. Can another drop zone use this today, lawfully and practically, and if not, when? (Licence, Open-Meteo's terms for a business, and that no card reads a config.)
2. What is the one file to copy, and the one command after it, to see my own page locally?
3. Which tool output goes in which config field, and where do a radar's position and a station's proper name come from?
4. Which of a station's two elevations and two positions is the one to type?
5. What does a page actually print for each optional field I leave out? The shape document defers this to "the later phases".
6. Is `date` the day a thing was read or the date of the thing, and in which time zone (several readings here were made after midnight UTC on the evening before)?
7. When the drop zone's rule is a sign or a briefing with no web address, how is it cited?
8. May two instances share one address, and how is an instance made and kept current (template, fork or thin copy)?
9. For a developer: which document wins when the plan, the contract, the brief and the walk differ, and what is the next move that needs nobody's answer?
10. For SDAZ: has anyone at the drop zone been asked anything? Every fact here is from its website, a school's page or the maintainer.

## What I did not read or run

- Not run: `npm test`, lint, typecheck, build, or any `DZ_CONFIG` build; no page was rendered. Every statement about what a page "would print" is from the documents.
- Not run: the setup tool for SDAZ's or LSPC's point (one run only, for a made-up Kansas point); `--save-answers`; the failure path.
- Not opened: any Skydive Arizona page or PDF, AXIS, USGS's terms, or any other outside source. The five hazard headings and the restriction's wording are taken from the config as written.
- Read in part: `docs/dz-config-walk.md` (lines 1 to 402 of 520; the file index at its foot not read); `src/domain/dzSetup.ts` (header and types only); `docs/skydiving-aircraft-research-2026-11-30.md` (the first 30 lines and a search); `docs/open-questions.md` (the added lines only, of which the long licence paragraph was read once).
- Not read: `src/config/dz/shape.ts` and `shapeDoc.ts` beyond a search, `scripts/dzSetupLookup.ts`, `scripts/dzConfigShape.ts`, `scripts/dzImagery*.mjs`, `scripts/dzSourceSurvey.py`, `tests/dzConfig.test.ts`, `tests/dzConfigLspc.test.ts`, `tests/dzConfigShapeDoc.test.ts`, `tests/dzSetup.test.ts`, the fixtures, and lines 1 to 19 and 260 on of `tests/dzConfigSdaz.test.ts`.
- Not looked at: the other branches (`claude/dz-values` among them), so whether round two has since answered any of this.
- Side effects of my run: the tool's JSON went to `/dev/null`; nothing was written in the worktree (`git status` clean after the runs). Each run set `TSX_DISABLE_CACHE=1`; whether tsx then wrote nothing to the system temp folder was not checked.
