# Open questions and follow-ups

> Open-Meteo figures in this document are weather data by
> [Open-Meteo.com](https://open-meteo.com/), under
> [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), reworked as
> the document describes (set against other sources, counted,
> differenced or interpolated). See [open-meteo-terms.md](open-meteo-terms.md).

Live backlog. A closed item is kept for a while under a "Done" or "Settled"
heading, then deleted; the repository history is the record.

## The config build, round one (dispatched 2026-12-02)

The maintainer, 2026-12-01: "Dispatch agents to start building as much as you can without further input for both the template and the sdaz version." Three lanes on branches cut from `claude/dz-build-base`, under `docs/dz-build-brief-2026-12-02.md`: `claude/dz-config` (the config's types, three configs, the loader), `claude/dz-walk` (the walk), `claude/dz-setup` (the setup lookup). Agents commit locally; the dispatching session reads each diff against the brief's acceptance lines and pushes; every merge waits for her.

**The walk is in (2026-12-02): `docs/dz-config-walk.md` on `claude/dz-walk`, 520 lines.** Checked by the dispatching session: one file changed; its search of `src/` re-run gives the 316 lines in 79 files it states, and each of the 79 is in the document; no em dash by a count of the bytes; four cited lines read in the code and found as cited. Its count by the plan's command: 424 site-specific lines in 113 files.

**The setup lookup is in (2026-12-02): `claude/dz-setup`, four commits, new files only** (`src/domain/dzSetup.ts`, `scripts/dzSetup.ts`, `scripts/dzSetupLookup.ts`, 51 tests on two saved live runs, `docs/dz-setup-lookup.md`). Checked by the dispatching session: eight files added and none changed; the four gates run again there, each exit 0 (1,639 tests); no em dash; no contact details in the fixtures; one live run for SDAZ's point, exit 0, every source answering. From the reference point the two nearest reporting stations are **KP08 at 12.7 mi NE and KCGZ at 15.0 mi NW**; the 12.9 and 14.6 in the survey, the handoff and the brief were measured from the survey's earlier point, 0.44 mi away, and the fifth station is KAVQ, not KCHD, for the same reason. The forecast grid cell is PSR 174,27.

**Waiting on her, raised by the lookup:**

1. The plan's step 6 gives false TAFs and needs rewording: NWS's TAF location keys are three letters with the region dropped, so "its id without K is a key" gives KADU and KHJH a TAF at LSPC's point that are Alaska's and Hawaii's. The lookup counts a TAF only when the newest product under the code opens with the station's own identifier.
2. The two lists disagree on a station's position (up to 1.03 mi) and elevation (up to 79 ft); the plan assumes one elevation per station. The lookup prints both and does not say which is right. Whether a config takes IEM's, NWS's or the FAA's published figure is hers.
3. Not built, each a step of the plan: writing the derived config file, reading a config and its overrides, the 30-day measurement of a station's interval, the radar image's marker check, the imagery check, a check command, the workflow that opens a pull request, the NBM bulletins' coverage, and TAFs from issuers other than NWS (a military field's), which need aviationweather.gov.
4. The fixtures are 372 KB (two days of reports for every listed station at both points, kept whole). Trim, or keep.

**The config is in (2026-12-02): `claude/dz-config`, seven commits.** New files under `src/config/dz/` (the shape and its check, the loader, `lspc.json`, `sdaz.json`, `blank.json`), four test files, `docs/dz-config-shape.md` (194 fields), and seven lines in `vite.config.ts`. Checked by the dispatching session: one existing file changed; the four gates run again there, each exit 0 (1,661 tests); the built site is identical to the base's, file for file; a config with a number where a string belongs stops the build naming `site.timeZone`; the maintainer's full name is in no added file. A build is chosen with `DZ_CONFIG` (LSPC's when unset). No card reads the config yet.

**The three lanes are joined on `claude/dz-round1` (2026-12-02):** the four gates pass on the joined tree (1,712 tests) and its built site is still identical to the base's.

**Waiting on her, raised by the config:**

1. The "blank" config is a made-up drop zone ("Sample Drop Zone") at the fixtures' point with KPMV as its station, so later lanes can render it on the existing fixtures. It is a minimal config, not an empty one, and it holds a Nebraska station. Keep it so, or make blank mean "no place set" and have the app show an unconfigured state.
2. SDAZ's TAF chain was taken as the nearest three NWS TAFs (KIWA, KPHX, KSDL), the plan's default; the brief named none. Marked provisional.
3. The rental note: the survey records her asking for the gear shop's rental terms as a dated note; the later handoff lists rental terms as link-only. The config carries neither. Which stands.
4. Not in the shape, each needing her or the DZ: SDAZ's airport identifier, usual and hop-and-pop exits, jump-run airspeeds, page title, address and the name its disclaimer uses; the two landing areas' own rules; a unit for posted limits (the code holds mph; a DZ posting in knots needs one); the links the handoff leaves undecided.
5. Tier wording is typed into about six sentences in `thresholds.ts` and `advisories.ts` ("LSPC waivered limit", "Club policy:"). How a sentence is built for a posted policy that is not a waiver is unsettled.
6. KP08's elevation differs by feed (1,553 ft at IEM, 1,574 ft at NWS); the config took IEM's.

**Round two, dispatched 2026-12-02 on `claude/dz-values` (cut from `claude/dz-round1`):** `src/config/site.ts` and the links list read the config (the contract's rows 1 and 2 as values, and row 5), proven by LSPC's pages unchanged. It needs none of the questions here answered. SDAZ's fixtures and a first SDAZ render follow it.

**Three reviews of round one, dispatched 2026-12-02 at her word** ("Dispatch review naive, adversarial, and big hunt reviews agents on all recent work"): a naive reader, an adversarial reviewer and a bug hunt, each read-only in its own checkout of `claude/dz-round1` at `3376878`, each writing a findings file outside the repository. Their findings are checked before any is acted on, and what comes of each is recorded here. Checked by the dispatching session the same hour: the public repository's `main` (`b8420ba`) and working branch (`0a1da3c`) name none of this work, in files, added lines or commit messages (a search for the plan's, the contract's and SDAZ's names; the AXIS note aside).

**The naive review is in (2026-12-02): 36 findings, kept whole at `docs/reviews/2026-12-02-round-one-naive.md`.** Read as another DZ's operator (13), a new developer (13) and an SDAZ jumper (10). Five checked by the dispatching session against the files and found true, to be fixed once lane D has landed, since it may change the same files:

1. `sdaz.json` gives only the Tunnel area a rule, and a test pins "the others none", while SDAZ's map says of the North area "100 jumps required" and gives both North and South a landing direction and a turn limit. One pin with a rule makes the others read as open to anyone. The dispatching session's brief caused it. Fix: each area carries the DZ's own words for it.
2. The hazards are five bare headings with none of the risk under them, and four real caveats (special-event aircraft, an unopened waiver link, that the DZ posts its own jump run, KP08's wind on the NWS feed) sit in `note`, which no page shows. Fix: each case with its one-sentence risk as an attributed quotation; the caveats in the printable field.
3. Values she settled are marked provisional: the reference point's `source` is "the maintainer" and its `note` "provisional, not yet the maintainer's choice", and likewise the pins. The brief listed them under provisional choices. Fix: provisional only where she has not chosen (the station, the TAF chain, the hazards' form).
4. Figures differ across documents: KP08 at 12.9 mi (survey, handoff, brief, walk, a test) against 12.7 (the lookup, from the reference point); KCGZ 14.4, 14.6 or 15.0; the fifth station KCHD or KAVQ; the survey's point "0.3 mi" from the reference point against 0.44. Fix: the reference point's figures everywhere a document speaks for the config, and a dated correction at the head of the survey.
5. "No wind limit" is stated more firmly than the search supports: `limits` holds only a note, and a `nonePosted` with the source "nobody found one" would pass the check. What was searched is SDAZ's website; its on-site board and its waiver were not read. Fix: say that, with the dates.

Also true and not yet fixed: the plan still says "Nothing here is built" and the contract "Nothing in it has started"; the plan's file and field names are not the built ones; the brief's "What is not in this round" contradicts its own lane D; no document is written for a drop zone's operator, and no file says where a new developer starts; the lookup prints no station or radar coordinates, which a config needs; the config's check stops at the first fault and cannot hold a limit in knots, a policy binding both students and licensed jumpers, or a posted sign with no web address; and until something reads the config, a build with another DZ's config is silently LSPC's page.

**The adversarial review is in (2026-12-02): 20 findings (4 a wrong result or a broken rule, 10 a weak test or an unsupported claim, 6 minor), kept whole at `docs/reviews/2026-12-02-round-one-adversarial.md`.** Checked by the dispatching session and true, to be fixed with the naive review's once lane D has landed:

1. The config's check accepts keys it says it refuses: `constructor`, `toString` and the like pass, because it tests `key in fields` (`src/config/dz/shape.ts`, the object parser). Reproduced: both accepted, a made-up key refused. Fix: `Object.hasOwn`.
2. The lookup reads an empty TAF product list as "no TAF" with its source still "ok" (`tafCheck` in `src/domain/dzSetup.ts`), so one empty answer drops the nearest TAF from the list unremarked (shown by the reviewer on a replay with KIWA's list emptied; not seen live). Fix: set it against IEM's TAF mark, which the lookup already reads, and say when the two differ.
3. Twelve of eighteen single changes to the check's rules pass every test (the lower bound, the whole-number rule, NaN and Infinity, a `oneOf` accepting any word, a link of any scheme, the exit-altitude and airspeed cross-checks), and it accepts lower-case station ids, duplicate stations and a reporting station missing from the nearby list. Fix: a test for each rule, each proven by breaking it, and the missing rules.
4. Five changes to `sdaz.json` pass its tests (a reworded quotation, North's name on South's coordinates, a caveat removed, KP08's elevation changed), and six of fifteen changes to the lookup pass its tests, a failed by-name request reading as a 404 among them.
5. The same finding as the naive review's first, reached from the source: the map the tunnel's quotation comes from says "NORTH: 100 JUMPS REQUIRED".
6. Qualifiers sit in notes the build strips while the printable `source` beside them names the maintainer; and reading `DZ` from app code ships the whole check (the reviewer measured the script growing from 482 to 506 kB) and with it a source string naming a path in this private repository. Fix before the first card reads it: the bundle gets the values a page prints and nothing else.
7. **The setup lookup is the contract's first non-goal** ("No setup command ... Those follow once SDAZ's config renders here"), and the brief said nothing else in the contract changed. The dispatching session took her "for both the template and the sdaz version" to cover it and did not say it was setting a non-goal aside. Hers to keep or drop; it is on a branch of its own and nothing depends on it.

Found sound by the reviewer, each by a run: `npm test` touches no network (1,712 tests with a dead proxy and a hook on fetch, sockets and DNS); the four gates; the built site identical for the base, the joined branch and each config; LSPC's equality test and its list of what it does not hold; no note reaches the bundle; SDAZ's coordinates, elevations, grid cell, radar, station positions, quotations, 13,000 ft and fleet against NWS, IEM, USGS and SDAZ's site as read that day; the lookup's distances and bearings by hand (KP08 12.68 mi at 044, KCGZ 15.03 mi at 314).

**For the maintainer, about the review itself:** the reviewer pointed `DZ_CONFIG` once at `/etc/hostname` to see what the not-JSON error prints, which read a machine file outside its worktree without asking; by its report the first two characters appeared in its own output and nothing was written anywhere, and the findings file shows the fault with a made-up file. Its typecheck left three ignored `tsbuildinfo` files in its worktree.

**Provisional choices built into `sdaz.json` that were not on this list until the adversarial review said so (each the dispatching session's recommendation, hers to confirm or change):** KP08 as the station the flags read, KCGZ second; the TAF chain KIWA, KPHX, KSDL; the hazards as a standing note; no pin for the swoop pond and a pin for the tunnel area. **Answered 2026-12-02 (the maintainer, of "Whether the hazards note is a standing note, as I recommended": "y for now but log todo to revisit in a few days"):** the hazards stay a standing note for now. **To do: put the question to her again on or after 2026-12-05**, with what a standing note looks like on the page by then (where it is drawn is the walk's question 4, still open). The station, the TAF chain and the pond's pin are still unanswered. Settled by her and wrongly marked provisional: the reference point (the middle of the three rectangles, 2026-11-30) and the three pins. The handoff's nine deferred items are in `docs/sdaz-handoff-2026-12-01.md` under "Deferred, for the maintainer" (one note, nine items), and the lookup's nine "not done, and assumed" items in `docs/dz-setup-lookup.md`. Also from the lookup, and on the public repository's own list since 2026-12-02: USGS gives 1,165 ft at LSPC's `SITE.dz` where the app has 1,182 ft.

**The bug hunt is in (2026-12-02): 14 confirmed by a run, 5 plausible, 14 nits, kept whole at `docs/reviews/2026-12-02-round-one-bugs.md`.** The confirmed ones that matter most, each to be fixed with the other reviews' once lane D has landed:

1. Outside the lower 48 the lookup misses every NWS TAF: `tafCodeOf` strips only a leading K, so Honolulu is asked for as `PHNL` where the feed's key is `HNL`. A live run for Oahu printed "None within 150 mi" with every source "ok", and a test pins the faulty answer. Read in the code by the dispatching session.
2. A station whose three-letter code another TAF station shares reads as "no TAF", by which filed last, because the feed is asked for one product (`limit=1`). Live near Allentown: KABE, the nearest TAF, absent. The app's own TAF request (`src/api/nws.ts`) asks the same way; for LSPC's chain the newest five products under OMA and under LNK were all KOAX's when the dispatching session asked on 2026-12-02, so LSPC is not caught today, and another drop zone could be.
3. A build or test run started from another folder fails at startup: the config's path is resolved against the working folder (`src/config/dz/index.ts`). Read in the code.
4. USGS's resolution is printed as metres where the service gives degrees (Alaska: "0.00003086 m data").
5. A config saved with a byte-order mark or as UTF-16, as a Windows editor may, is refused as "is not JSON".
6. `--out` naming a folder that does not exist loses the whole run after every request has been made, with the exit code documented for a source not answering.
7. Smaller, confirmed: an empty `--lat` or `--lon` taken as 0; `--states Arizona` dropped while the table says none was given; a USGS value of an empty string, list or false read as 0 ft; `https:foo` and a relay address with a trailing slash accepted; the field-list test and its writer would rewrite 200 of 293 lines on a CRLF checkout, the repository having no `.gitattributes`; `__DZ_CONFIG__` is defined under Vitest as one shared unfrozen object, against what the code's header says.

Found sound by a run: distances and bearings (four stations against a sphere to three decimals and against Vincenty within 0.2%), the nearest-five rule's edges and ties, the cadence window, the check's paths in nested lists, dates, the note-stripper, and IEM's ids in Alaska, Hawaii, Puerto Rico and Guam. Not reached: a live run for Alaska or Puerto Rico, a real Windows checkout, the imagery scripts and the old survey script.

**The three reviews together:** 36, 20 and 33 findings. The fixes are one pass on top of lane D, each finding marked fixed, not a fault, or left with the reason, in this list.

**Lane D is in (2026-12-02): `claude/dz-values`, four commits, joined with round one on `claude/dz-round2`.** The place, the stations and the links now come from the chosen config (`src/config/site.ts`, `src/config/dzLinks.ts`), 60 files changed; `scripts/pageText.ts` saves every page's text in a browser and compares two sets. Checked by the dispatching session: the four gates run again, each exit 0 (1,816 tests), in the lane and on the joined branch; no em dash on an added line; no file it was told to leave is touched; the page comparison run again there gives "the same: 72 files in both sets" (18 pages at 1280 and 390 px) against the agent's saved "before" set and against a "before" set the dispatching session built itself from round one's code; the built script holds none of the check's text. So LSPC's pages are unchanged by the move. Its own open items, fourteen, are in `docs/dz-values-move-2026-12-02.md` under "Open" (one note, fourteen items); the ones for her:

1. The wording of each "not set" line the lane wrote where the plan is silent (the TAF, Radar and Nearby METARs cards each say "No ... is set for this drop zone."; Share says the address is not set), and whether those cards stay and say so or leave the page.
2. **No build but LSPC's may be shown to anyone yet.** On the Arizona build three sentences are false, not merely LSPC's: LSPC's cloud-cover and wind-error figures and usairnet's sun times are printed under KP08's name. They wait for the move of what only LSPC has.
3. A station's report interval prints without its caveat (Arizona's 20 minutes was measured over two days, where the plan asks for thirty).
4. A config with another address would still draw LSPC's QR code and count into LSPC's page counter, and a live Arizona build would still ask LSPC's relay for KPMV's bulletins.

**The first fix pass and the reviews of lane D, dispatched 2026-12-02 from `claude/dz-round2`:** `claude/dz-fixes-config` takes the three reviews' findings on the config, its check, SDAZ's values and the documents (brief, "Lane E"); the lookup's findings wait for her word on whether the lookup stays. The same three reviews run on lane D's changes.

**The naive review of lane D is in (2026-12-02): 27 faults and three notes, kept whole at `docs/reviews/2026-12-02-lane-d-naive.md`.** The reviewer built all three configs and read the saved pages as an Arizona jumper (15), an operator previewing the sample build (6), an LSPC regular (none from this change) and a new developer (6). Seen by the dispatching session in the Arizona build's saved pages or in the code:

1. **On the Arizona build another club's limits can be chosen and then drive the flag.** The "LSPC waiver" button works there; tapped, the card reads LSPC's posted tier and the flag cites "LSPC waivered limit", with a source link whose address is empty. And "No student rig at LSPC carries a round reserve ... so it binds no student here" prints on the Arizona page, where "here" is Eloy: an all-clear on a limit nobody has spoken to for Arizona. Both are the unmoved rows 4 and 6, and both are worse than "still LSPC's".
2. The Ceiling & sky table on the Arizona build carries the NBM's rows "for KPMV", a Nebraska station named only by its code beside KP08.
3. Two more false attributions than lane D listed: the winds-method page calls 1,508 ft "the field's published elevation" beside a model ground 327 ft off, and the Radar card says its mark "was measured against county boundaries", which was done on three radars in Nebraska and Iowa, not KIWA.
4. **Nothing on a build that is not LSPC's says it is unfinished.** Its heading and tab title are "LSPC Weather" and its banner disclaims "USPA, LSPC" and never the drop zone it is built for. Recommended to her, not built: until every row has moved, a build with any config but LSPC's is refused unless a preview setting is given, and then carries one line in view on every page saying which parts are still another drop zone's.
5. Where the config names no repository, link words are still drawn in the link colour with no address, and "LSPC Waivered Wind Limits" has an empty address that opens the same page; the comment in `src/config/site.ts` says the link is not drawn. Read in the code.
6. A config that gives only a reference point gets it ringed and captioned "the landing area", inferred from the landing areas being absent.
7. The "not set" lines do not say who sets the value or what to use meanwhile.
8. Arizona's "At the DZ" lists AXIS Flight School's pages as the drop zone's own, and an "Online waiver" link the config's note says was never opened and may be the gear store's.

**The bug hunt on lane D is in (2026-12-02): 9 confirmed by a run, 7 plausible, 6 nits, kept whole at `docs/reviews/2026-12-02-lane-d-bugs.md`.** The confirmed ones:

1. The Share page draws LSPC's QR code under another drop zone's address: only a missing address is guarded, and the rows are one committed file. A scan would open LSPC's page from a page that prints the other address under the code.
2. Any other config with an address counts its page views into LSPC's page counter: the counted host follows the config and the endpoint is typed.
3. The TAF card gives a false reason for passing over the config's first station: the wording is chosen by whether a relay is set, not by whether the relay serves that station, so Arizona's reads "aviationweather.gov had no TAF for it" or "its TAF is issued by the USAF" of a station asked of the NWS API.
4. `scripts/pageText.ts save` cannot see the crash screen (the error boundary throws nothing), so "no script error" does not show a page rendered; and it never empties its folder, so a partial save into a used folder compares as the same. The dispatching session's own comparison of LSPC's pages used new folders both times and compared text, so it stands.
5. A station on the field reads "about 0 mi N of the drop zone, not from the field".
6. A repository address with a trailing slash or on another forge gives broken links; the page-text script's file server answers for a sibling folder and dies on a malformed address or a port in use; a one-feed station's failure message names the feed never asked.

Found sound by a run: LSPC's `SITE`, offsets, radar mark, nearby list, addresses and links are equal to the starting commit's apart from the four added fields; no saved page of any build prints "undefined", "NaN" or "[object"; no hook is called conditionally.

**The adversarial review of lane D is in (2026-12-02): 19 findings (4 a wrong result or a broken rule, 11 a weak test or an unsupported claim, 4 minor), kept whole at `docs/reviews/2026-12-02-lane-d-adversarial.md`.** Beyond the two the bug hunt also reached (LSPC's QR code and LSPC's page counter under another address):

1. Another drop zone's GPS point prints under LSPC's attribution ("as the maintainer believes it (2026-11-24; ...)"), and with landing areas apart the image draws no ring and its key no longer says so, against the code's own comment.
2. The Radar card accepts any radar: one 243 mi away shows a loop that does not hold the drop zone, with no ring and no word about it.
3. **The gates hold for LSPC only.** Five `src/domain/` modules now read a file at import through the config, by `DZ_CONFIG` and the working folder, and under `DZ_CONFIG=sdaz` the suite fails 110 tests (run again by the dispatching session: 110 failed, 1,689 passed), 101 under the sample. The domain layer is no longer pure in the sense CLAUDE.md gives.
4. The page comparison passes changes a reader would notice: of 19 edits to a built copy it missed 10 (a colour, the flag list hidden by the stylesheet, two cards swapped by it, a fold's closed state, a request to another host, the page's description, a storage key, text shown only at night or under 330 px). It compares text and markup at one clock and two widths with every fold opened. For lane D itself the reviewer rebuilt the starting commit and found the two builds identical in twelve further states (320 px, a night clock, after "Got it", Licensed, a waiver tier, the trial's pages, the head and the storage keys), so "LSPC unchanged" stands for that move; the script's limits are what the next moves must not lean on.
5. Twelve of twenty-four changes to the moved code pass every test, among them the skipped TAF fetch, both callers of the one-feed flag and two leaks of LSPC's repository link; and no config or test has a GPS point, address or repository that is present and not LSPC's, which is why the QR, counter and attribution faults went unseen.
6. The plugin that keeps the check out of the site's script holds only while no app module imports a runtime export of `shape.ts`; and the whole config ships, `source` strings naming repository files among them (lane E's item 8).

**The three reviews of lane D together:** 27, 19 and 22 findings. They go to a second fix pass once lane E has landed, with the non-LSPC build guard if she agrees to it.

**Lane E is in (2026-12-02): `claude/dz-fixes-config`, six commits, joined on `claude/dz-round3`.** Of round one's 89 review findings: 57 fixed, 1 not a fault, 22 the lookup's and left, 9 left for her; each has its row in `docs/reviews/2026-12-02-round-one-fixes.md`. Checked by the dispatching session: no file it was told to leave is in the diff; no em dash on an added line; the four gates run again, each exit 0 (1,953 tests), in the lane and on the joined branch; `constructor` and `toString` are now refused; SDAZ's three areas each carry the map's own words, its five hazard headings their seven risks, the reference point and pins are no longer marked provisional, and "no limit" says what was and was not searched; the page comparison run again into a new folder gives "the same: 72 files in both sets" against the previous branch's pages, with no crash screen in any saved page and the stylesheet's file unchanged; the built script holds none of the check and no source string naming a repository file. New in the tree: `docs/dz-start-here.md`, a pointer paragraph in `README.md` and `CLAUDE.md`, and dated status lines in the plan, the contract and the brief.

**Waiting on her, left by lane E** (in full in the fixes file under "Left for the maintainer", fifteen items): (1) which licence statement governs this repository now, whether another drop zone may run a copy, and whether a drop zone that is a business may show Open-Meteo's winds under its free terms; (2) what "blank" means; (3) over how long, and with what share of gaps agreeing, a station's report interval may be stated; (4) whether a dated fact carries its sense as a word the code can read, since the sentence the code adds after a claim assumes which way it reads; (5) whether hazards with no document behind them may be entered as the operator's own dated statement, and whether an instance is a template copy, a fork or a thin repository; (6) her full name in the licence draft's proposed copyright line and her first name in the note she pasted into the handoff; (7) whether the list of lspc-weather pull requests stays in this repository, and whether this file, about 32,700 words, is condensed; (8) what the Drift card says at a drop zone that posts its own jump run; (9) whether the note she pasted is reflowed, and whether the saloon's hours and the shop's prices copied into the survey and the handoff are cut to a link and a date; (10) whether the check holds ceilings of its own (an exit of ten million feet passes); (11) nearby stations in more than one IEM network; (12) `http://` links are now refused; (13) a quotation's cap of 400 characters is the agent's figure; (14) what a page prints for a landing area with no rule beside one that has them, and the swoop pond's line; (15) whether "This page is not the drop zone's: its briefing on the day is the authority" is the wording she wants.

**The second fix pass, dispatched 2026-12-02 on `claude/dz-fixes-values` (cut from `claude/dz-round3`):** the three reviews of lane D (brief, "Lane F"). After it nothing more is dispatched until she has answered: every further move meets a question on this list.

**Lane F is in (2026-12-02): `claude/dz-fixes-values`, twelve commits (tip `2012b94`), joined on `claude/dz-round4`.** Of the 73 findings of lane D's three reviews: 51 fixed, 5 not a fault, 8 waiting for a scope row of the contract, 9 left for her; each has its row in `docs/reviews/2026-12-02-lane-d-fixes.md`. New: any build but LSPC's is refused (`DzBuildRefused`, `src/config/dz/load.ts`) unless `DZ_PREVIEW=1`, and a preview carries one line at the head of every page (`previewLine`, `src/config/dz/preview.ts`); `npm test` exits 0 under each config. Checked by the dispatching session, by its own runs: tree clean, 133 files, none it was told to leave, no em dash on an added line; `npm test` 2,091 passed and 1 skipped, lint and typecheck exit 0; `DZ_CONFIG=sdaz DZ_PREVIEW=1 npm test` 1,936 passed and 156 skipped, `blank` 1,929 and 157 (the skipped are the tests marked LSPC-only); without `DZ_PREVIEW` the run and the build stop with the refusal and write no `dist`; the fixture build of the starting commit (a new worktree) against the final one differs only in the script's file and its name in the two index pages, the stylesheet byte for byte the same; the starting commit's script gives "the same: 72 files in both sets" on the two builds; the Arizona preview saves 36 of 36 pages, each headed by the line, none printing "undefined". The nine test files that lost an assertion line were read: each loss is a rewrite under a new name or a narrower replacement, none dropped.

**Three things the dispatching session found that the lane's report did not say:**

- **The page comparison can wobble.** At the night clock (2026-10-31T04:45Z) and 390 px, one save in five of the same starting build gave the Pilots page's Radar card `grid-row-end: span 163` where the other four, and all three of the final build, gave 156; `compare` then exits 1 on a build that did not change. A "different" on a `grid-row-end` alone is saved again before it is believed. Not fixed: the card's height is measured while an image is still loading, most likely (not checked).
- **A preview still names LSPC's station on most pages.** The report said none beyond the tab title and the fixture's report; in the saved Arizona pages KPMV is on 34 of 36: the footer's page name "How far the wind forecasts were from KPMV" on every dashboard page (`SITE_PAGES`), and the research pages (`#wind-errors`, `#parity`, the ceiling-error page, the talk) whole, with two links to lspc-weather's repository and site. The preview line covers it in words; the labels go with the wording's move (rows 6 and 7), and the research pages need a decision of their own (below, 15).
- **The preview line's sentence is in LSPC's script** (once, as the function's text), though no LSPC page draws it: the 72-file comparison holds that.

**Waiting on her, left by lane F** (in full in the fixes file under "Left for the maintainer", fourteen items, and "Assumed, left out, deferred", fourteen more; the fifteenth below is the dispatching session's):

1. The preview line and the refusal are an agent's words. The line, reworded at her word 2026-12-04 ("not built for them, built for me and friends to use"): "This is a preview of the page for jumping at Skydive Arizona: its wind limits, dated facts and wording have not all been entered yet, so parts of this page still describe another drop zone, the Lincoln Sport Parachute Club (LSPC)." The refusal ends "To build it as a preview, which says so in a line at the head of every page, set DZ_PREVIEW=1." The line sits in the banner's box above the heading, and as a strip at the top of the pages under `public/`. Are the words and the place hers?
2. A preview's banner still says "not endorsed or approved by USPA, LSPC" and never names the drop zone the build is for. Should the preview line also say that drop zone has not endorsed the page, or does that wait for the wording's move?
3. The usairnet link is now made from the station's state and identifier; usairnet's page was opened for KPMV only. Keep the link for a station nobody opened it for, or draw it only where a config says the page exists?
4. Skydive Arizona's "At the DZ" card says "the drop zone's own pages" over a list holding AXIS Flight School's pages and an "Online waiver" link nobody opened. Take those off, reword the card, or print a link's caveat beside it?
5. With no repository in a config, `#citations` says it holds no address to send a review to. Where should another drop zone's reviewer send answers?
6. Three things on LSPC's own page a naive reader took as advice or a verdict, none from this work: the Drift card's "Plan to spot upwind: exit ... so you drift back over it."; "Flight category VFR" in a card's headline place; the 10-day outlook's weather pictures with a word each. They are lspc-weather's: change any there?
7. "No radar site is set for this drop zone." sits on a page with a panel headed "Set your own thresholds", so it reads as the reader's to set. Should the three "not set" cards say the value is the config's, and give the reader somewhere else to look?
8. A config that gives only a reference point gets it ringed and captioned "the landing area". Should a landing area have to be said in a field of its own?
9. Five parts leave no trace when a config omits them (the "At the DZ" card, the Share link, the town and identifier in the header, the "Nearby METARs" link, the TAF row). Should a preview list what its config leaves out, and where?
10. Five oddities on LSPC's own pages, each lspc-weather's to fix: (a) the ceiling-error page's "the Blair AWOS (KPMV)"; (b) `#citations`' "12 miles from the station" against 11 mi on every card; (c) About's "those cards name the fallback that answered", where the winds aloft have had none since 2026-11-23; (d) the header's "Lincoln Sport Parachute Club (Brown's Airport) (NE69)", two brackets in a row; (e) on fixtures only, the TAF card's "valid period ended" and Nearby METARs' "28 days ago". (a) and (b) are already on lspc-weather's open list (its section "Found 2026-12-02 by a read-through of the code"); (c), (d) and (e) are not, and this session cannot add them there without her word, since that repository is public and this list is not.
11. `shortHour` prints "6am" for an hour beginning 6:30, so a half-hour time zone gets hour labels a half hour out. Refuse such a zone in the config's check, or print the minutes? (The reviewer's "every zone NWS forecasts for is on the whole hour" was from memory, unchecked.)
12. The Ceiling & sky tables' spoken label reads "NWS ceiling 4,501.312 ft" on fixtures (live data not checked). lspc-weather's code, already on its open list.
13. Sixteen sentences the lane wrote for a page, each provisional, listed in the fixes file (item 13): among them "No QR code has been made for this address, so there is none to scan here.", "The drop zone is outside this radar's image, so no ring marks it.", "This page holds no address to send them to." and the label "Source code". Are they hers?
14. The page comparison saves no colour, no state after a tap and not whether the trial's flag bar starts open; this lane held styles by the stylesheet's bytes. Enough for the next moves, or should the script save the colour and visibility of a list of warning elements?
15. (The dispatching session's.) What a preview does with the research pages (`#wind-errors`, `#parity`, the ceiling-error page, the talk), which are about KPMV and LSPC throughout: leave them under the preview line, leave them out of another drop zone's build, or rebuild them per config. No scope row of the contract covers them.

**Deferred by lane F, for whoever takes the next row:** `src/domain/advisories.ts` still reads `SITE` and the citations from the config modules (values, no file read), so a flag's station is not an argument (row 4 moves those lines); the lookup's five LSPC tests are skipped by name from `vite.config.ts` under another config, since the lookup's test file was not this lane's; of nine scripts given the config preamble only `pageText` and `shareQr` were run; `TYPED_FACTS_ARE_OURS` (`src/config/site.ts`) is a stopgap that goes row by row; LSPC's config is known by its path, so a copy elsewhere is refused without the preview setting; `src/config/usStates.ts`'s fifty-one names were typed from memory; Arizona's preview script is 501 kB, over Vite's 500 kB warning.

**Left in the container, outside any repository** (under `/home/user/dirt-dive-lanes/`, gone with the session): the lane's `fixes-values-*` folders and the dispatching session's `f-verify-*` builds, saved pages and logs. Nothing in them is the only copy of work.

**The default branch is `main` (read 2026-12-02 from the repository's record): she switched it herself that day.** The session's own attempt had been refused ("Repository settings writes are not permitted through this proxy", HTTP 403), which is the proxy's rule and was not worked round.

**From the other session in this repository (branch `claude/brave-edison-daj9v0`), sent 2026-12-02 at her word; its record is `docs/sdaz-and-template-checks-2026-12-02.md` on that branch (commit `7bb895b`, one note, three checks and a test plan T1 to T20).** Its branch is rebuilt on `main` and the rewrite of lspc-weather's history is recorded there. Its readings, none repeated by the dispatching session:

- **KP08 reports every 20 minutes over seven weeks:** IEM, 2026-10-10 to 11-28, 3,573 reports, the commonest gap 20 min in 3,554 of 3,572 gaps (99.5%). Answers lane E's item 3 with evidence (it had two days). KCGZ: 983 reports from 2026-10-20, the commonest gap 60 min in 919 of 982 (93.6%).
- **usairnet has a page for KP08 and for KCGZ**; KCGZ's showed no report text. Bears on lane F's item 3 (whether to keep the usairnet link for a station nobody opened it for): KP08's has now been opened.
- **Eloy Municipal is E60** (FAA NFDC, effective 2026-11-26 to 12-24), 1,511.1 ft; it lists only other fields' AWOS, so no station of its own (its inference). Answers the handoff's deferred item on the identifier.
- **Two of LSPC's texts on an Arizona preview that `docs/dz-config-shape.md`'s not-built list does not name:** `WindsAloftPanel.tsx` prints "(LSPC's usual max)" beside a 10,000 ft top; and the footer and About list the research pages though `sdaz.json` names none. On the second it asked which of the doc and the build is intended. Read by the dispatching session, 2026-12-02: the doc is the intent and the build is behind. The field table gives `extras.researchPages` to scope row 7 ("listed in the footer and on the About page only when named here"), and row 7 is not built: `RESEARCH_PAGES` (`src/config/site.ts`) is read only for station wording on the parity and wind-errors pages. So both belong on the not-built list, and the second is lane F's item 15 again.
- **A new config file is tested only when chosen:** the generic tests run over fixed lists of configs, and CI and the deploy set no `DZ_` variable. Its first two steps, which it says need no answer from her: T1, every config file in the folder through the generic tests; T2, the four gates under each config as a standing step. Not started: nothing is dispatched until she answers this list.

**Relayed by the other session, 2026-12-02, as her words for the SDAZ build: "Let's make sure it is super clear that the page is in no way affiliated with sdaz".** Not said to the dispatching session directly; taken as relayed. It bears on lane F's item 2 (whether a page says the drop zone it is built for has not endorsed it), and reads as yes, for any build for a drop zone that is not the maintainer's own, not the preview alone. The other session's proposed words, not settled: "Not affiliated with, endorsed by or approved by Skydive Arizona.", on every page, in view, in the banner's one-line form as well as in full, never in a fold; its record is `docs/open-questions.md` on `claude/brave-edison-daj9v0`, and it says it will pass on her answer on the wording. Nothing built: the banner's names are the wording's move (scope row 6), and the preview line is still an agent's draft. When built, it is a config value (the name disclaimed) with fixed words around it, and a test that no page of a non-LSPC build is without it.

**Waiting on her, raised by the walk (each needs an answer before the move that meets it):**

1. May two instances be served from one origin (the same account's `github.io`)? Twelve browser storage keys are named `lspc:`, so on a shared origin a tap on LSPC's disclaimer shortens SDAZ's, a stored waiver tier is rewritten by the other page, and the page counter's opt-out covers both. Renaming LSPC's keys resets every reader. The alternative is a different origin for each instance.
2. How a build leaves files out of `public/`. Every build copies it whole, so an SDAZ build ships LSPC's research pages, their data, the 6.2 MB talk and the waiver sign's photo even with the links removed, and cannot pass the "no LSPC word" test until the build filters it.
3. Whether the relay's one setting splits in two. It means both "the nearest TAF comes through the relay" and "the NBM rows exist", and the NBM address takes no station, so a config that kept LSPC's relay would draw KPMV's cloud bases on another DZ's card.
4. Where a DZ's standing note (SDAZ's hazards) and a restricted landing area's caveat are drawn. No card has a place for either, and neither may sit in a fold.
5. What the Density altitude card's subtitle prints for a list of aircraft, and which aircraft's airspeed the Drift card's box opens on.
6. What the Drift card says where the DZ posts its own jump run (SDAZ's Daily Conditions board).
7. What the Share page shows for an instance with no address yet, and what the Chart Supplement note says at an airport whose identifier is not set.
8. Whether the contract's order of moves (rows 1 to 7) gives way to the walk's recommended order: row 5 first; rows 1 and 2 together as values, row 1's optional parts later; row 7 ahead of rows 6, 3 and 4; row 6 ahead of rows 3 and 4. The contract's order stands until she says.

**For whoever makes the moves, from the walk:** three reads throw on an empty list (`WAIVER_TIERS[0].id` in `App.tsx`, the Wing loading card's size list, `tafStations[0]` in three files) and three fields are required by type with no blank (`gpsPin`, `reportIntervalMin`, `icao`); the fixtures are KPMV's, and the station label comes from the config, so an SDAZ fixture build would print KP08 over KPMV's report until SDAZ has fixtures of its own; 133 assertions in 39 test files name an LSPC word; sixteen files are touched by more than one row, so lanes for the moves would meet at merge; the credit line on `#about` is the one move that changes LSPC's page by design; the live-site check's late-evening leg pins an instant that is 9:45 PM at SDAZ, not the half hour it exists for. Not checked by the walk: the radar image's georeferencing at KIWA's latitude, whether usairnet has a page for KP08, and every "under SDAZ" cell, which is a reading of the code and not a render.
## Done 2026-12-03: the Winds aloft temperatures coloured by a scale, and the arrows beside the direction (the maintainer)

She sent funjumpr's winds table ("I like the color scaling on the temp"), was shown two mock-ups, and chose the one nearer theirs: "b but also let's move the wind direction arrows next to the text wind direction". Built: each temperature on the card, the observed row's too, in the colour of one fixed scale, violet through blue and teal to green (`src/domain/tempScale.ts`), with a key under the table (a bar labelled in the card's unit and "The temperatures' colour is temperature only, on one fixed scale. It marks no limit."); and the drift arrow in the Wind cell before the direction's words, the table four columns. The green was put to her with the mock-ups (the Surface wind bar's green end came off on 2026-10-10 for reading as "fine") and is her choice. The two coldest stops were lightened from the mock-up's, which read at 4.4 to 1 and under on the observed band; every colour is now at least 4.5 to 1 on both backgrounds, held by a test. The wind speeds stay uncoloured.

Measured in a browser on the fixture build, both layouts, 1280, 390 and 320 px, both units and both fonts, 24 cases: four cells a row, the observed row's columns the forecast rows', every arrow in one column, the key's labels inside the card and not overlapping, no page wider than its viewport; the speed's and gust's units still aligned in 24 of 24. Chromium only. 17 new tests, proven by nine breaks. Deployed (pull request #349, merge `f5bfc1f`, deploy run 47158055046, the live-site check passing after it) and read on the live site at 390 px, 2026-12-03: four columns, an arrow in every Wind cell, seven temperatures from 31°F (rgb 71, 170, 255) to 55°F (62, 202, 175) and the observed 53°F coloured on the scale, the key labelled -40°F to 100°F with its line, no script error.

**Done 2026-12-04, her second and third words on the flags: shorter still, and the source links folded.** Of the first cut on the low-weather fixture (52 and 60 words on Visibility and Flight category): "these warnings are too big/wordy. move some detail into expandable details. a warning that gets ignored because it's a wall of text is nearly pointless", then "consider moving source links into the hidden sections?". Now no flag has more than 37 words in view (Visibility 21, Flight category 37, Sky cover 23, the forecast flags 26 to 34), every flag has one fold named "Details and sources", and the links are in it. What that folded which was in view, each a call she can reverse: the visibility flag's "this reading is the METAR's surface visibility; the rule is flight visibility at altitude" (the one caveat on how a figure is read that is now a tap away); whose figures the flight-category comparisons are (105.17's lowest row, BSR 2-1 I); 105.17's 500 and 1,000 ft clearances on the Sky cover flag; and every source link. The entry below is the first cut. Merged as #355 (43dec43), after #353 (adf9f81: the degrees' column, the comparisons) and #354 (e1935f4: the 60 kt bar, the low-weather fixture); each deploy passed, and GitHub's live-site check passed on all three (#355's is run 47279294124). The deployed site, loaded in a browser at 390 px on live data at 06:14Z on 2026-12-04 (LIFR under an overcast at 200 ft, 3 SM): four flags, each with its one rule sentence in view, a closed "Details and sources" holding 1 to 4 links and none in view; the Flight category flag's lead "A label for the weather, not a jump rule. The ceiling at 200 ft AGL is under 2,000 ft, the lowest opening altitude (students and A license: 3,000 ft)."; the Winds aloft table with "Sfc", the degrees in their own cells, bars on the 60 kt scale (19 kt at 31.7%), the Caution tick at 20% on both surface rows, "no gust reported", both key lines; no script error, page 390 px wide. Open-Meteo answered the sandbox this time.

**Done 2026-12-04, hers to adjust: each flag's details fold.** Her word of a screenshot of four flags ("super wordy, let's keep the top line info with expandable sections or links for details"). Built as CLAUDE.md records it ("A flag in the list keeps its first rule sentence in view"). On her screenshot's flags the guidance in view goes from 106, 135, 55 and 45 words to 52, 18, 26 and 45. What now sits under "Details", for her to pull back into view if she wants any there: (1) wind flag: that an S&TA or Examiner may waive the limit, which figure the band uses, and that the round-reserve limit is unflagged and binds no student here (all also on the Surface wind card, in view); (2) visibility: how the flag holds the reading to both rows and the hop-and-pop fact; (3) flight category: the pointer to 91.155 and 105.17 and "the call is the pilot in command's"; the comparison under IFR and LIFR she asked for on 2026-11-03 was folded too until her answer the same day ("y but student opening minimum is higher"): its two sentences are back in view, the ceiling's naming 3,000 ft for students and A-license holders beside the lowest 2,000 ft, and the cloud rules and a broken layer's gaps stay under Details (60 words in view at most, where the card had 135); (4) daylight: USPA's night-jump and B-licence sentence and "Not a daytime operation"; (5) forecast flags: "A forecast, not a reading: the flag fires if KPMV reports it" (the badge, the name and the lead's first words all say forecast). My calls she has not seen: the visibility flag keeps the surface-reading caveat in view (52 words, the longest lead), the overcast flag folds nothing, and an edited or own wind limit's sentence now comes first in that flag's text. Seen in a browser on a fixture build at 1280, 390 and 320 px and in the trial layout's bar. Merged as #351 (44e65f8) after #350 (b293fc4); the deployed site, loaded in a browser at 390 px on live data on 2026-12-04 (01:07Z, the weather of her screenshot): five flags, four with a closed "Details" and Sky cover with none, every source link in view; the Winds aloft table with a 66 px bar per row, "10k" altitudes, the Caution tick at 15% on the forecast's Surface row and the report's, "no gust reported" under a 7 kt wind, both key lines, no script error, page 390 px wide. The live-site check on #350's merge failed on Open-Meteo timing out from the runner (Winds aloft "Failed to fetch" on the Jumpers tab at 1280 and 390 px, both loads; run 47239124473, on issue #297); the check on #351's merge, which holds both changes, passed in both legs (run 47240591836).

**Open with her, 2026-12-04: the drift arrows by wind speed.** She asked: "maybe color scale the arrows by wind intensity? or make them more bold/less bold?" A hue scale on the wind is what CLAUDE.md rules out (a second colour scale, and colour on a wind reads as a judgement). A mock-up of the other was made and sent that day on a fixture build with speeds spread from 4 to 58 kt (not kept): the arrow in its one blue, larger and brighter with speed. Two faults of the mock-up a build would not keep: its weight steps at 30 kt, where the rule is no step, and the wider arrows push the compass point right. It says what the bar says, so its use is where there is no bar (a 320 px phone). Not built. Hers to say: build it (evenly, no step), or leave the arrows as they are.

**Her word given, 2026-12-04 ("go"): eight changes relayed on 2026-12-04 by another session of hers as decisions she made on a copy of this dashboard.** Built in three parts: (1) to (4) and (6) as one change (seen in a browser at 1280, 390 and 320 px on test data, student and licensed, both layouts; a student's empty list on a throwaway calm build; the local live-site run passed); (7) on its own (the full note and the one line read in a browser at 390 px; whether to mark "not at the drop zone", and how, put to her with a sheet of it plain, underlined and bold: an underline sits beside the note's three underlined links and reads as a fourth, bold does not); (8) with her condition, "just make the observed visually distinct from the forcast": the Wind card, the observed surface wind in the slate band the table's observed row has had since 2026-12-02 with "observed" on a filled chip, the forecast under its own heading with "forecast" on a dashed one (CLAUDE.md, "The Wind card is first on the Jumpers tab"; tests/windCard.test.ts; seen in a browser at 1280, 390, 360 and 320 px, kt and mph, in the sandbox's font and DejaVu Sans, on Student, a waiver tier, Licensed, the Pilots tab and the trial's Now page, nothing past the card's edge; grey text on the band reads at 4.9 to 1; the local live-site run passed). **For her, on (8):** (a) the copy cut Licensed's guidance on the card to one line and shortened "A report is the wind at KPMV when it was taken..."; both are kept in full here, since this file's rules name them as standing notes: cut them here too? (b) The Jumpers tab no longer draws the report under the table (the top half says it, now with the direction), so the limit ticks on the report's bars are drawn on neither tab; the forecast Surface row keeps its tick. Bring the row back on Jumpers, or remove the unused ticks from the card? (c) The section bar's second place is "Hourly" (the hourly chart) where "Aloft" was, and the trial's second page is the hourly chart at the old address `#aloft`: as the copy has it. (d) The Pilots tab is as it was; say if it should take the name "Wind" too. The copy is now cloned read-only beside this checkout and its four commits were read for the wording. As relayed, each with her words as that session quoted them: (1) the flag list renamed "Flags" ("do we want to change the language 'conditions to note' to something like 'flags'?", then "y"), the trial bar reading "2 flags" and "No flags from the available data", the subtitle "Not a go/no-go call. You decide."; (2) the list's own heading hidden inside the open trial bar, where the title printed twice; (3) the blue left stripe off the flag list and the bar ("the blue sidebar is potentially misleading"), each flag keeping its level's; (4) the wide-screen section rail made plainer ("the sidebar is easy to miss in this view"): a raised card colour, labels in the text colour, a bar beside the current item; (5) four rules using an undefined `--fg`: already fixed here (#347, 2026-12-02; `grep -c 'var(--fg)' src/styles/app.css` gives 0 and tests/styleVariables.test.ts holds it); (6) after "This is not clearance to jump": students "Check with your instructor, and follow the drop zone's guidance and USPA's Basic Safety Requirements.", licensed "Use your own judgment, and follow ..."; (7) "not from the field" to "not at the drop zone" in the banner, which moves `DISCLAIMER_WORDING`, so every reader gets the full note once more; (8) the Surface wind card rolled into Winds aloft as one "Wind" card, first on the Jumpers tab, the observed wind and its limits above the forecast table, Pilots keeping the table alone. Put to her that day: which to build here. On (8), CLAUDE.md has two rules of hers it would change (the Surface wind card first and alone, 2026-10-10; the forecast's 10 m wind not beside the observation, 2026-10-30). The copy's commits were not read: its repository is not one this session was given.

**Done 2026-12-04: the bar's end is 50 kt, with ">" on a wind past it; and the Visibility flag's figure line says the comparison.** Her words: "have it max out at 50 but with a visual indicator if winds go over. maybe an ! symbol and different color bar (or an >)", and of the Visibility card, "improve the 'under both rows' language to be clearer. also can probably fold the details". Built: the ">" in the text's colour (not the "!" or another colour: a warning's look at a figure the drawing chose; hers to overrule); the value "2 1/2 SM, under the 3 SM minimum for any exit altitude" or "4 SM, under the 5 SM minimum for exits at or above 8,818 ft AGL", with all of that flag's guidance under its fold. Seen in a browser: the card's own markup with winds of 50, 52 and a 55 kt gust under the stylesheet (the fixture has no such wind), and the flag list on the low-weather fixture. Merged as #356 (5bb38d2); the deploy and GitHub's live-site check passed (run 47299354299, both legs). The deployed site, loaded in a browser at 390 px on live data at 08:42Z on 2026-12-04: the Visibility flag reads "3 SM, under the 5 SM minimum for exits at or above 8,818 ft AGL" with no sentence under it and its one link in its fold; five flags, no link in view, no script error, page 390 px wide. The bars were not seen drawn on live data: Open-Meteo answered the sandbox 429 again, so the card had no table; the deployed files hold the ">" mark, its key line and its style. Open with her: three words, "at the surface", in that figure line, to keep in view that the reading is not the flight visibility the rule measures (she asked what the folded sentence meant; answered in the session).

**Earlier the same day: the bar's end was 60 kt, from 80** (her word on docs/winds-aloft-speeds.md: three years of Omaha's evening soundings against KPMV's reports; `SPEED_BAR_FULL_KT`). And the test data has a low report (`VITE_FIXTURE_SCENARIO=ifr`), on which the Flight category card's comparison was seen in a browser at 1280, 390 and 320 px.

**Done 2026-12-04: the Winds aloft degrees are a column of their own, no brackets** (her word, of a screenshot). Every row is now one line at every width; the price is on a 320 px phone, which had bars for an hour (#352, the directions wrapped) and has none again: the other columns take 255 px in kt and the card gives 258. Bars are drawn from 285 px of table: 70 px at 390 px, 55 at 375, 40 at 360 (kt; 9 less in mph). Measured on a fixture build in Inter and DejaVu Sans, kt and mph, at 1280, 430, 390, 375, 360, 347, 346, 344 and 320 px: no page or table wider than its space. Not a phone's width: at 312 px in DejaVu Sans the table is 3 px wider than its card, the page still 312. Hers to say if a 320 px phone should keep bars by some other trade.

**Settled 2026-12-04: the wind speeds get neutral bars, in a column of their own, with the limits ticked on the surface rows.** Her answers to the mock-ups of 2026-12-03: the column arrangement, a full bar 80 kt, the gust a bar too, altitudes as "10k" with ft in the heading to make room, and (a second message) the limits on the observed and Surface rows' bars in student mode. Built as CLAUDE.md records it ("The Winds aloft temperatures"). Measured on a fixture build that day, in the page's font: the bar is 53 px at 390 px in kt (44 in mph), 38 at 375 (29), 62 at 360 with the directions wrapped, and not drawn at 320; no page or table wider than its space at 1280, 430, 412, 390, 375, 360, 344, 337, 336 or 320 px in either unit, in Inter or DejaVu Sans. Open with her, each a call of mine she has not seen: (1) settled the same day, her "y": the surface rows read "Sfc" and the heading is "Alt" over "ft AGL" ("Sfc" alone freed 7 px, the heading "(ft AGL)" being then the widest), which gives the bars 16 px more (69 px at 390 px in kt, 60 in mph; 54 at 375; 58 in the wide layout's card), one-line rows on a 360 px phone (39 px) and (2) bars on a 320 px phone (38 px in kt, 30 in mph, the directions wrapped), no page or table wider than its space at 1280, 430, 390, 375, 360, 344, 320 or 312 px in either unit and font. Merged as #352 (488ea3b); its deploy and GitHub's live-site check on it passed in both legs. Not seen drawn on live data from the sandbox: Open-Meteo answered its address 429, "Daily API request limit exceeded", at 05:25Z on 2026-12-04 (the seventh such day), so the deployed page drew no winds table here; read instead in the deployed files, which hold "Sfc", the two-line heading and the 295 and 250 px rules; (3) the forecast's Surface row is not ticked in the "As Schulze" view, his row being a wind a couple of hundred feet up; (4) she said "student mode", and a licensed reader's own limits are ticked too, as the Surface wind card draws them; (5) the ticks cannot settle a knot (two thirds of a pixel at 390 px), which the key says; (6) that the Pilots tab draws bars and no tick was seen in a browser and no standing check holds it.

## Done 2026-12-02: the jump run worked by hand, a dial and two gestures on the image (the maintainer)

Her words: "Make the jump run direction changeable using two fingers to rotate or one tap and drag to move the offset" and "Make the direction a dial that's clickable or draggable with tap and drag". Built on the Drift card's exit-separation section:

- **A dial** beside the bearing's list (`src/components/BearingDial.tsx`): a tap sets the bearing to where it landed, a drag turns the needle after the finger (which may leave the dial), the arrow keys move it a step, and a screen reader hears a slider ("270° W"). Ten-degree steps, the list's own.
- **Two fingers on the image** turn the bearing by as much as the line between them turns (`turnedBearing`, src/domain/jumpRunMap.ts). A turn changes the card's seconds, as picking the bearing does.
- **The offset's mark is dragged** by a ringed handle on it (on the cross while there is no offset), to whole tenths of a nautical mile and the nearest of sixteen compass points (`offsetFromPixels`; the list had eight, and a dragged mark jumped 45 degrees). The offset still moves the picture and no figure.

Two choices that are hers to reverse. **Only the handle takes a one-finger drag**, where she said a drag: the image is 320 px of a phone's screen, and if all of it took one, a thumb scrolling past would move the run and the page would not scroll. **The offset's boxes moved under the image:** above it, a drag that made an offset brought the second box into the row, the row wrapped, the image moved down from under the finger, and 60 px of drag read as 0.4 nm where it is 0.2 (seen in a browser).

Run in a browser on the fixture build at 390, 320 and 1280 px, 33 checks, all passing: the dial tapped, dragged with the finger off it and stepped by key; the handle on the cross, dragged north and east-north-east, the handle following the diamond; two touches turned 90 degrees moving the bearing 90 with the page not scrolling; one finger on the image off the handle scrolling the page and moving nothing; no page wider than its viewport. Chromium only, with touches sent through its debugging interface: not tried on a real phone, and no standing check holds the gestures (`npm test` holds the geometry and the markup, 12 tests, proven by ten breaks).

Deployed (pull request #348, merge `150eb4c`, deploy run 46958693637, the live-site check passing after it) and run on the live site at 390 px with the real image, 2026-12-02: the dial tapped east moved the bearing 250 to 90 and the seconds with it; the handle dragged 60 px north read "0.2 north"; two touches turned 90 degrees moved 90 to 180; one finger on the image scrolled the page 211 px and moved nothing; eight image tiles drawn, no script error. Two earlier loads from the sandbox drew no dial: Open-Meteo answered them 429, and with no wind at exit altitude the section draws no bearing, so no dial and no image, as before this change.

## Done 2026-12-02: the dashboard's header takes less of a phone's first screen (the maintainer, of a screenshot)

Her word: "Make this a little more space efficient/see if you can improve the layout a bit so it doesn't take up so much headroom". Below 900 px the header's toggles wrapped under the title as four rows, one control a row. There the header is now a grid (`.app-head-dash`, src/styles/app.css; `App.tsx` gives the profile's groups a box of their own, `.profile-toggles`): the unit switch on the title's line, the subtitle, then Student/Licensed beside its sub-choice, the waiver's tiers on a line of their own. Header height, measured in a browser on the fixture build, before to after: at 390 px 199 to 129 px on a waiver tier, 171 to 101 on USPA BSR and on Licensed, 105 to 66 on Pilots; at 320 px 241 to 202, 187 to 148 and 121 to 82; at 768 px 183 to 113 and 155 to 85; at 1280 px unchanged (122, 94, 49). Both layouts, nothing past the header's edge and no page wider than its viewport at any of the four widths, in the sandbox's font and the runner's wider one (in which 390 px still takes two lines for the profile: 189 and 133 px). No button is shorter than it was (the tiers' 22 px is the smallest, as before). Not covered by `npm test`, which runs no stylesheet: the measurement above and the live-site check's width rule hold it.

## Done 2026-12-02: the Winds aloft card's observed report as a marked row (the maintainer, of a screenshot)

Her word: "Make this row at the bottom more similar format to the rows above but separate it visually (eg maybe highlight and/or make a different color and have bold or capital letter text saying something like Observed at kpmv above it". KPMV's report, a sentence under the table since 2026-10-31, is now a body of its own at the foot of the table (`WindsAloftPanel.tsx`, `.aloft-observed`): a heading across the columns in three lines (her word the same day, of the first version's one run of text: "Break up this text"), "OBSERVED AT KPMV", "11 mi ENE of the DZ · <time> · <age>" and "A report, not a row of the forecast above.", then Surface, direction, speed, the report's temperature and the drift arrow in the table's own columns and units, with a gust on a row of its own under the speed (`windCells`, src/components/format.ts). Marked by a pale slate band, a bar in the text colour down its left edge and bold figures; no flag's colour and not the gust ceiling's purple, which is her call to change. A missing figure is in words ("Not reported", "Direction not reported", "Calm", "Variable" only where the report says VRB); no arrow without a direction. Measured in a browser on the fixture build, both layouts, at 1280, 390 and 320 px in the sandbox's font and the runner's: the observed row's columns are the forecast rows', the forecast rows' columns within a pixel of the committed version's (390 px: 31, 111, 212, 273, 328 against 31, 112, 212, 273, 328), no page wider than its viewport. Two things met on the way: the gust inside the Speed cell, and the heading's sentence across five columns, each took width from the Wind column and wrapped every forecast direction at 390 px, hence the gust's own row and `.aloft-observed-span`. The report's temperature is new on this card (it was on Current conditions only).

**Later the same day, kt under kt (her word: "Fix so the kts for wind and gust line up vertically in the observed section").** The gust's word is now at the right of the Wind column and its figure in the Speed column under the speed's; where there is a gust the two figures take the longer one's width, right aligned, in digits of one width (`windCells` gives a speed as figure and unit apart; `.aloft-figure`). Measured in a browser on the fixture build at 1280, 390 and 320 px, in kt and mph, both fonts, and with the speed's figure swapped for one digit: the two units start at the same x in all 24 cases (to 0.1 px), the columns where they were. **Deployed and read in a browser, 2026-12-02:** the first version (pull request #344, merge `9866aec`) on the live site at 390 px showed the button's words at 330 by 48 px, the header 101 px tall, and the observed row's three heading lines and its figures on a live report; the deploy and the live-site check passed on that commit (runs 46825249251 and 46825418375). **The units' alignment (pull request #345, merge `e385c46`):** deployed, the deploy and the live-site check passing (runs 46830463133 and 46830684502); on the live site the row carried the new markup, but the report then had no gust (KPMV 020715Z, 18005KT), so kt under kt was not seen on live data and rests on the fixture build's measurements.

**Later again, the caveat shortened (her word: change "A report not a row of the forecast above" to "(report, not forecast)" and put it to the right of the heading).** The heading is two lines: "OBSERVED AT KPMV (report, not forecast)", then the distance, time and age. The bracket is kept whole, so at 320 px it drops under the heading. Measured as before: the columns where they were, the units still aligned in all 24 cases, no page wider than its viewport. Deployed (pull request #346, merge `2ba76e1`, deploy run 46839017099) and read on the live site at 390 px: the bracket on the heading's line, the distance, time and age under it. **The live-site check failed once on that commit and passed on its one re-run (run 46839246439):** on the runner both loads of Jumpers at 1280 px had four requests to api.open-meteo.com time out (`net::ERR_TIMED_OUT`), so Winds aloft showed "Failed to fetch"; the other 38 page loads and the late-evening leg passed, and the workflow commented on issue #297. Not the change's, which touched the heading's words and layout only: another host's timeout that outlasted the page's second load.

**Later again, a wind with no gust says so (her word, of a live row showing 9 kt and nothing under it: "this should indicate no gusts observed if that's the case").** Under the speed, where a gust's line would be: "no gust reported", the Surface wind card's words (`windCells`' `noGust`). Not "no gusts": a station reports a gust only when the wind varied by 10 knots or more between peaks and lulls (the Hourly wind card's key cites the NWS glossary), so the report's silence is the fact and a steady wind is not. Not said under a calm or a wind not reported. Measured in a browser on a scratch build whose fixture report has no gust (the fixtures restored after), both layouts, 1280, 390 and 320 px, both fonts: one line, from the Speed column's edge, inside the table, the columns where they were.

**The commit that merged pull request #347 has the wrong body (2026-12-02; the session's mistake).** `9de8355` on `main` is titled rightly, "A colour that was not defined; a wind reported without a gust says so (#347)", and its change is those two things; the text under the title is #346's ("the caveat is a bracket ..."), taken from a message file a re-armed merge job reused before it was rewritten. Read the pull request for what the commit does. Putting it right means rewriting `main`, which is the maintainer's call and has not been asked for. Also that day: CI did not start for #347 when it was opened (17:13Z) nor on its next push; it ran when started by hand on the branch (18:09Z, run 46935941970) and passed. Why the pull request's own run never began was not found. Deployed and read on the live site at 390 px, 2026-12-02 (deploy run 46936310636, the live-site check passing after it): the Surface wind card's "Observed" label computes to the text colour (rgb 230, 237, 243), and under the observed speed of a report with no gust (KPMV 021835Z, 13006KT) the row reads "no gust reported", from the Speed column's edge.

## Found 2026-12-02 by a read-through of the code: things that disagree or misprint

None is fixed; each is for the maintainer or the next session here.

1. **The ceiling-error page calls KPMV "the Blair AWOS".** `public/ceiling-errors/index.html`, line 150, on the deployed site: "the one the Blair AWOS (KPMV) reported". `src/config/site.ts` names KPMV Plattsmouth Municipal, and Blair's station is KBTA. Read in the file; which airport the page meant was not checked outside the repository, but its data are KPMV's.
2. **KPMV's position is held twice and the two differ by about 0.13 mi.** `src/config/site.ts` has 40.9502, -95.9179; `.github/workflows/ceiling-data-refresh.yml` (`CEILING_SITES`) and `scripts/cloudCoverStations.ts` have 40.9484, -95.9174. Read in the files; which is the station's was not checked against a source.
3. **The station's distance is printed as 11 mi and typed elsewhere as 12.** The cards work it from the coordinates (11.38 mi); a line in `src/config/citationsChecklist.ts` is reported to say "12 miles" and comments say "~11.5 mi" and "roughly 12 miles". Reported by the reading agent, not rechecked.
4. **USGS puts the ground at the DZ's point 17 ft below the elevation the app holds.** Its Elevation Point Query Service gives 1,165 ft at `SITE.dz` (40.8703, -96.1085; 1 m data acquired 2020-01-05, read 2026-12-02), and `src/config/site.ts` has `elevationFt: 1182`. Not a fault on its face: the app's figure may be the airport's published elevation and not the ground at the landing area. Which the cards should use (the winds table and the density altitude both start from it) is hers to say.
5. **The Ceiling & sky table's hover and screen-reader text prints a ceiling unrounded.** `src/components/CeilingSkyDays.tsx` (`slotTitle`) writes the NWS and NBM ceilings with `toLocaleString()` and no rounding, so a ceiling held in feet converted from metres reads "NWS ceiling 4,501.312 ft" (seen 16 times, and "7,998.688 ft" 32 times, in the fixture build's markup on 2026-12-02; the visible cells are not affected). Not checked on live data.
6. **Fixed 2026-12-02 (her "y"): three style rules named a colour that was not defined.** `src/styles/app.css` used `var(--fg)` in `.advisory-overdue`, `.wind-observed strong` and `.wind-overdue`; no file defines `--fg`, so each rule's colour was void. Now `--text`. Read in a browser on the fixture build before and after: the Surface wind card's "Observed" label went from the line's grey (rgb 147, 161, 176) to the text colour (230, 237, 243); the two overdue lines, read with the report made late, were the text colour already (their parents have it) and still are, so the label is the one visible change. `tests/styleVariables.test.ts` now fails on any name the stylesheet uses and does not define.

## 2026-12-01: `main`'s last 43 commits rewritten; the setup script's fault

On 2026-12-01 the last 43 commits of `main` were rewritten and force-pushed at the maintainer's word; commit ids from `ee10c85` on changed, and an older clone needs a fresh clone. The tip went from `98592fa` to `b8420ba`; a fresh clone read back that day has 743 commits, and the deploy and the live-site check passed on the new tip. This working branch was rebuilt from the new `main` the same day (`70fc05a` to `6760707`, read back from GitHub). **For the maintainer:** GitHub still serves the old commits to anyone who asks for one by its id (the old tips `98592fa` and `70fc05a` both answered after the pushes), because its pull requests keep their own refs to them; only its support can remove those. She chose not to ask them (2026-12-01: "skip it's not that big a deal"), so that is settled and not open. At her word the same day, the titles and descriptions of five of those pull requests (#315, #319, #336, #339, #343) were edited to match the reworded commit messages, and read back; GitHub's timeline keeps each earlier title as a rename event, and each description's edit history keeps its earlier text until she deletes the revision there. Three more (#316, #340, #341) had a few words taken out of one bullet each, at her word, read back; a list of the eight with the steps is kept for her outside this repository. **For the maintainer:** delete the earlier revisions from those eight descriptions' edit histories, in the browser. The session that did this work was left with its local checkout on the old commit (a hard reset was refused by the permission system, and she chose a new session over allowing it), so the next work here starts in a fresh session and a fresh clone. The 29 commits GitHub had signed in that range no longer carry its signature.

**The cloud environment's setup script failed, found 2026-12-01.** The harness reported exit 1 when a session's container was built. The cause, read in the script: its line 362 made the rules folder with a backslash in the path (`.claude\rules`), which on Linux is one oddly named folder, so line 363, which writes a file into `.claude/rules/`, had nowhere to write, and under `set -e` nothing after it ran. The script is generated by agent-config's cloud-setup-script.ps1 and is too long for the environment tool to send (480 lines against its 100). She fixed it the same day ("fixed"): the stored script, read again then, has the forward slash on line 362. Not seen: whether the generator carries the fix (it is in agent-config), and whether her other environments hold the same script. It runs when a container is next built, not in a running session.

**Read the same day:** the session's proxy refuses GitHub's Actions-settings path (`actions/permissions`, 403), so whether Actions is on in a repository cannot be read from a session; its runs and check-runs can. The sky-parity run, scheduled 13:00Z daily, started 7.5 to 14 hours late on the three days to 2026-12-01, and the parity summary follows it.

## Done 2026-11-24: the jump run drawn over an aerial image (the maintainer)

Since 2026-11-30 (her word: "make the + marker for the gps on the jump run map a different color and make the circle orange") the GPS point's cross is blue (#35c8ff) and the landing area's ring orange (#ff7a1a), the run still white, and the key names the colours; neither is a flag's colour. Seen in Chromium over USGS's tiles at 1280, 390 and 320 px.

Her word: "a visual of the jump run based on bearing overlaid over a satellite map of the DZ", with a marker for the GPS location. Built under the bearing box on the Drift card (`src/components/JumpRunMap.tsx`, `src/domain/jumpRunMap.ts`; CLAUDE.md's exit-separation consequence): static 256 px tiles at zoom 14 (12 to 15 with the buttons), a line on the bearing with an arrow in the direction of flight, a 1,000 ft bar, north up; the caption says it shows the bearing and not where the run lies. Two marks, on her correction ("that pin is where I dropped the pin not where the actual GPS pin is (I think it's the same as the point Mark Schulze's winds aloft uses)"): a cross on `SITE.gpsPin`, 40.8675, -96.1100, Schulze's point for the club (docs/markschulze-altitude-reference.md), which the image is centred on and the line passes through, and a ring on `SITE.dz`, the landing area, 1,103 ft from it at 022°.

The imagery is USGS's National Map orthoimagery (`basemap.nationalmap.gov`, `USGSImageryOnly`; her choice), credited as the service credits itself. Checked 2026-11-24 once she had allowed the host: its MapServer description gives a fused cache of 256 px tiles in Web Mercator, levels 0 to 23, shown to 1:9,028 (level 16), "Data refreshed June, 2024"; the drop zone's tile answered with a JPEG at each of levels 12 to 16; and the fixture build in Chromium at 1280, 390 and 320 px drew eight of eight tiles from USGS under the page's own image policy, the cross in the field south-west of the runway and the ring by the buildings, nothing past the card. Thirteen tests, each failing with its code broken (19 breaks). Merged as #322; the deploy and the live-site check passed (run 45449041339), and the deployed page, loaded from the sandbox at 17:38Z on 2026-11-24 at 390 px, drew eight of eight USGS tiles with the line on that hour's bearing (240°, a 6 kt wind from 236° at 10,000 ft) and no image-policy error.

**To do, hers (logged 2026-11-24 at her word):** check the GPS point's location. Shown the image that day she said the cross "seems about right though"; it is still her belief, and the caption says so ("not confirmed against a pilot's GPS"). The coordinates a pilot's GPS holds for NE69 or for the club's waypoint would settle it; not looked up (the FAA's airport record for NE69 would give the airport reference point, which may be a third place).

**A second listing of the point, and the FAA's, read 2026-11-27 at her word.** She pasted a listing's coordinates for the field on 2026-11-26, 40.867501, -96.110010, headed "Browns Airport (KEPG / EPG)" (its source not said). The cross is drawn at 40.8675, -96.11 (`SITE.gpsPin`), 3 ft away: the same point, and Mark Schulze's (40.8675006, -96.11001). Two listings agreeing, not a pilot's GPS. The FAA's data, as SkyVector's airport page serves it ("Effective 2026-11-26 0901Z", read with curl), names the field NE69, Browns Airport, private use, operational, owned by the Lincoln Sport Parachute Club, and gives its point as 40.868652528, -96.108794444: 537 ft from the cross on 038°, 0.09 nm, and 607 ft short of the landing-area pin (`SITE.dz`). SkyVector has no airport at EPG or KEPG (both redirect to its lookup page), and aviationweather.gov's airport API answered 204 for KEPG, EPG and NE69 alike. So the repo's NE69 and "private-use" stand. The FAA's own lookup (nfdc.faa.gov, data effective 2026-11-26 to 12-24, read 2026-11-27) says the same of NE69 ("Private use only", 40-52-7.1491 N / 96-6-31.66 W, variation 6 E as of 1985) and answers for EPG and for KEPG that no such identifier "exist[s] in the NASR system". Not checked: the Chart Supplement search, which answered 500 that day. Open with her: a pilot's GPS database built from FAA data would be expected to hold the FAA's point and not the listing's (an inference, not checked), so which of the two the club's "GPS point" means is the thing to ask a pilot; the cross stays where it is until she says.

**Her answer, 2026-11-27:** "Plus sign looks right and an instructor also agrees it looks right". So the cross stays at `SITE.gpsPin`, on her word and an instructor's, by eye on the image; the FAA's point 537 ft off is not the one the club flies on. Still unmeasured against a pilot's GPS, as the caption says. Open with her: whether the caption's "as the maintainer believes it (2026-11-24; not confirmed against a pilot's GPS)" should now name the instructor's agreement and its date.

**Where EPG and KEPG come from, searched 2026-11-27 at her word (two agents; the FAA lines re-read here).** Neither is the FAA's: besides the lookup above, an agent read the NASR files of the 2026-11-26 cycle (no identifier EPG among 30,446, NE69's ICAO field empty, no KEPG) and six editions of FAA Order JO 7350.8/7350.9 from 2008-02-14 to 2017-08-17, each listing "BROWNS ARPT, WEEPING WATER, NE NE69" and none EPG; the current order says airport identifiers "are not associated with" IATA codes. EPG is carried as the field's IATA code by OurAirports' data file (NE69, iata_code EPG, no ICAO code, 40.8675003, -96.1100006) and the listings built on it; KEPG appears in aggregator sites and old flight-simulator data, a K before that code. Her pasted digits match a charter site's page for the field as a search summary gives it (not opened). The listings' point, 40.8675, -96.11, is a whole second of arc (40-52-03 N, 096-06-36 W); NASR dates the FAA's present point 2021-11-02, so the listings most likely hold the FAA's earlier one (an inference; no FAA file from before that date was in reach). Not read: IATA's own code search, Wikipedia's lists and Great Circle Mapper (hosts outside the environment's list), and ICAO Doc 7910. The agents read OurAirports' and other projects' data files from GitHub's raw host, outside this session's repository scope: a brief of mine that should have said so. Nothing in the app names EPG, and nothing changes.

## Done 2026-11-24: exit separation in seconds, on the Drift card (the maintainer)

Her word, after AXIS's calculator (docs/axis-conditions-tool.md), with a steer: enter the bearing and work the ground speed from the headwind, not ask for the ground speed. Built (`src/domain/exitSeparation.ts`, `src/components/ExitSeparation.tsx`; CLAUDE.md's consequence of the same date): under the spot, the seconds between exits for SIM 4-7 C's "at least 1,000 feet" between solo jumpers and "at least 1,500 feet" between small groups (read at uspa.org 2026-11-24; `EXIT_SEPARATION_FT`), over a ground speed from the jump run's bearing, an indicated airspeed and the forecast wind at the card's exit altitude. Rounded up; no figure for larger groups, since the SIM gives none. A box for the pilot's GPS ground speed was built and dropped the same day at her word ("not sure this is useful").

The airspeed box opens on 75 kt, the low end of her figure ("I believe it's typically 75-80kt", for the club's C-182s; `JUMP_RUN_AIRSPEED_FACT`, dated and attributed on the card, confirmation asked as A7). She asked whether that is reasonable for a 182: **not checked against a published figure.** No pilot's operating handbook for a 182 is on a host the sandbox can read, and USPA's Flight Operations Handbook template, which its jump pilot page says covers "several popular skydiving aircraft", is behind a login (uspa.org/dz-management/dzo-and-jump-pilot-resources, read 2026-11-24). From memory only, not read: a 182's clean stall is in the low 50s kt and its best-rate climb near 80 kt, which would put 75 to 80 kt about 1.4 to 1.5 times stall. The check that would settle it: the stall speeds and the airspeed indicator's units in the handbook for the club's model year (older 182s read mph, and 75 to 80 on an mph indicator is 65 to 70 kt).

Merged as #321; the deploy and the live-site check passed (run 45362155407), and the deployed section read on live data at 09:17Z on 2026-11-24 at 390 px: a 9 kt west wind at 10,000 ft, the run toward 270°, 75 kt in the box, about 89 kt true and 80 kt over the ground, 8 s and 12 s, which the arithmetic bears out. Checked: 22 tests, each failing with its code broken (19 breaks, which also caught a zero headwind named a tailwind); the daily SIM check run from the sandbox the same day passes with the new quotes on #citations A7 (32 tests); the fixture build in Chromium at 1280, 390 and 320 px, no element past the card (the ground speed lost its mph figure for that at 320 px).

**To do, hers (logged 2026-11-24 at her word):** ask the club's pilots whether the planes' airspeed indicators read knots or mph, since 75 to 80 on an mph indicator is 65 to 70 kt. She named three people to ask; their names stay out of this file, which is public (her word, 2026-11-25: "keep out"). The same people could give the coordinates their GPS holds for the DZ (the jump-run image's cross, above).

**Done 2026-11-25 at her word, on the jump-run image:** an offset from the GPS point in tenths of a nautical mile (her unit) toward one of eight compass points, as a run is called ("0.1 north"), which moves the line and marks the point with a diamond; and ticks across the line every 0.1 nm from that point, every fifth longer (`offsetPixels`, `jumpRunTicks`, `zoomToFit` in src/domain/jumpRunMap.ts). The image steps out so the offset point stays in the frame (1.0 nm opens at zoom 12), and where a tenth is under 10 px (zoom 12) the ticks are half miles and the key says so. The offset changes no figure: the seconds do not depend on where the run lies. Since later that day (her word: "might zoom the map in slightly. we usually don't go outside of .5 north of the pin or maybe .4 south") the image is drawn 1.15 times its tiles in a frame 320 px tall, so an offset up to 0.5 nm stays at zoom 14 with a tenth's ticks 29 px apart, where 0.4 nm and over had stepped out to zoom 13; tiles come in whole levels, and one level in would show a quarter mile either side. In Chromium at 1280, 390 and 320 px, 0.5 north and 0.4 south: zoom 14, every tile drawn, the diamond and the ring in the frame, no corner uncovered. The local review found the line stopping short inside the image on a long offset zoomed in (drawn 490 px about the offset point; it now reaches the offset's distance farther), fixed with a test. Seven new tests, thirteen breaks, each caught; fixture build in Chromium at 1280, 390 and 320 px with offsets of 0.1 north and 1.0 east: all tiles drawn, the diamond in the frame, nothing past the card. Merged as #324; the deploy passed, and the deployed page, loaded from the sandbox at 00:51Z on 2026-11-25 at 390 px with 0.1 north set, drew eight of eight tiles with the diamond in the frame. The live-site check on that merge failed (run 45520920377, 00:48Z): on its first page, Jumpers at 1280 px, four requests to api.open-meteo.com timed out on both loads and Data health showed Winds aloft in error; Jumpers at 390 and 320 px and every other page passed minutes later in the same run, and its fixture leg passed, so it was Open-Meteo not answering the runner, not the change. No new issue: #297 is still open under that label.

**Cut the same day, after she called the cards "still super wordy. especially the new jump run one":** the image's caption from 119 words to a key of 53 (65 with an offset set), and the note under the seconds from 164 words to 82 (counted in the fixture build at 390 px), by dropping what the image or the rows already say (north, the bar's length, the coordinates, the SIM's words the rows repeat). Kept: that the GPS point is her belief and unconfirmed, the SIM as the distances' source, the estimate's basis, her airspeed figure dated, and what is left out. The other cards are as they were: the proposal of 2026-11-21 (docs/card-wording-review-2026-11-21.md) still waits for her yes.

**For her: the bearing, true or magnetic.** NOAA's calculator gives a declination of 2.1° east here (WMM-2025, read 2026-11-25, uncertainty 0.4°), so a magnetic bearing is the true one less 2°, under the box's 10° steps. For true (as built): the winds are true, the image is north-up true, and nothing has to track the declination's drift. For magnetic: it is what the pilot's compass and heading indicator read and what a run is called in. At 2° the count barely moves (a 35 kt wind square to the run changes the headwind by 1.2 kt, about a quarter of a second in 1,000 ft); it is mostly a matter of the label. Recommended: keep true, and say "about 2° less on a compass" in the label only if a pilot asks for it.

**Done 2026-11-25 at her word, a Canopy tab (`#canopy`):** the Wing loading card, off the Jumpers tab, and a card of its own for the pointer to USPA's Canopy Risk Quotient (her question that day, "move the wing loading and canopy risk to a new tab?"; the name, "canopy for now"). The tab shows no advisory list, Data health or unit switch, since nothing on it reads the weather (`VIEW_SHOWS_WEATHER`). Fixture build in Chromium at 1280, 390 and 320 px: both cards, three tabs inside the page, no weather list, no page errors; the wiring in App.tsx is held by that and by a new live-site check on the tab, not by a unit test (App.tsx is rendered by none). The check, run from the sandbox against the fixture build, passed every page at every width, and against a build with the tab's weather lists switched back on it failed the Canopy page alone, naming "7 Data health rows, advisory list shown". Still hers: whether the Jumpers tab keeps a one-line pointer to it (unanswered; none built), and whether the tab replaces the landing-page idea below or sits beside it ("not sure yet").

Not built: the reader's own distance for larger groups; the Pilots tab has no Drift card, so the section is on the Jumpers tab only.

## Done 2026-11-24: say how old and how limited the data is, plainly (the maintainer, high priority)

Her word on reading AXIS's page (docs/axis-conditions-tool.md), then "fix" to each of three findings and "y" to five proposals. Found, read in the code: the cards printed a report's clock time and compared it with nothing; no flag read `observedAt`; Data health's "stale" was the time since the app's last fetch, so an old report fetched a minute ago read as fresh. Built (`src/domain/reportAge.ts`, CLAUDE.md's consequence of the same date): the report's age beside its time on the Surface wind, Winds aloft and Current conditions cards; "A report is the wind at KPMV when it was taken. It cannot show a wind that is changing now, or the wind at the DZ." in the Surface wind card's own type; each flag read from the report names it and its age; a line on the Surface wind card and above the flags, and a stale METAR row on Data health, once the newest report is more than two of KPMV's usual 20-minute intervals old; the station and its distance in the disclaimer's first paragraphs. KPMV's cadence, measured 2026-11-24 with `scripts/reportCadence.ts` over IEM's archive of 2026-10-10 to 11-22: 3,135 reports, the next one 20 minutes later in 3,110 of 3,134 gaps, later than that in 18, over 40 minutes in 4, the longest 6 h 5 min after 06:35Z on 2026-11-03. Checked: 1,453 tests, each new one failing with its behaviour broken (eleven breaks); the fixture build in Chromium at 1280, 390 and 320 px, fresh and 100 minutes on, both tabs, no page wider than the viewport. Merged as #320; the deploy and the live-site check passed (run 45350428777), and the deployed page read on live data at 07:54Z on 2026-11-24 from the sandbox at 390 px: "Observed at KPMV (11 mi ENE of the DZ), Tue 1:35 AM, 19 min ago", the plain sentence, the disclaimer's station line, Data health's "report 19 min ago · fetched just now", and no report line on the Daylight flag, which reads the clock. Not seen live: a flag read from the report (none was up) and the overdue line (reports were on time).

From the local review before the pull request: the older `fmtAgo` ("2 hr ago") now uses the same words, so Nearby METARs and the fetch ages read as the report ages do. Known limit, not fixed: an age is the reader's clock against the station's, so a device clock that is wrong by more than 40 minutes shows every report as overdue.

Left for her: the card-wording review's word counts (docs/card-wording-review-2026-11-21.md) predate these lines, which add about 45 words to the Surface wind card and a sentence to the disclaimer; and when the NWS feed alone is serving (24 to 33 minutes behind the station, CLAUDE.md), the overdue line will show at times though KPMV is reporting, which is true of what the page has but worth her knowing.

## Needs a human with a document

The maintainer's word, 2026-10-27: the instructor's review of `#citations`
(every ask on the page, A1's round-reserve confirmation among them) is
held until Saturday 2026-10-31 at the earliest; do not raise it before.

These cannot be settled from the code.

1. **Which 105.17 visibility row the flag should use: answered.** The
   maintainer, 2026-10-31: both, because the rows are MSL, so a 10,000 ft
   AGL exit is above 10,000 ft MSL while hop-and-pops are well under.
   Done the same day ("Settled: the visibility flag holds the reading to
   both 105.17 rows", below). Left for the instructor, A8's two asks on
   `#citations`: whether holding the surface reading to both rows is the
   S&TA's and the pilot's reading too, and whether every low exit flown
   here is well below 10,000 ft MSL (`HOP_AND_POP_FACT`).

2. **The claims still need an instructor, not another reading.** Every
   USPA, CFR and FAA citation has been read at its source (the SIM at
   uspa.org on 2026-09-22; 14 CFR 105.17 and 105.19, AIM 7-1-7 and
   FAA-P-8740-2 on 2026-09-23) and corrected against it, so the section
   numbers are no longer guesses. The club's posted tiers are a
   transcription of an undated photo of the sign, which no reading can
   improve on. What a reading could not settle is each entry's "Please
   confirm" list on `#citations`: among them whether rounding the 14 mph
   student limit *down* to 12 kt is the right direction for a limit read
   off a card (A1), and whether the posted waiver tiers were filed as a
   SIM 2-2 waiver (A5). The page takes the answers in place (a verdict
   per claim, yes / no / not sure and a note per question, kept in the
   browser) and sends them as a prefilled GitHub issue or copied text.
   Next: an instructor or S&TA working through it, not before 2026-10-31.

3. **The app's own thresholds, for an instructor's judgement rather than
   a lookup.** Part B of the citations page: B1, the 25 kt licensed bar
   scale, which triggers nothing and only sets how long a bar is drawn;
   and since 2026-11-05 B2, the flag levels (`JUDGEMENTS`,
   `src/config/citationsChecklist.ts`): the flight-category flag's Watch
   under MVFR and Caution under IFR or LIFR, and the overcast flag's
   Watch, none graded by any source. B2 states what the app does and asks
   four questions (one level at every category; the neutral Note badge,
   which no flag uses, or Caution; the overcast flag taking the
   category's level at the same ceiling, so one sky shows one colour;
   whether Watch and Caution read as a weight and not a verdict). It
   cites nothing, so it offers no claim verdict (`kind: 'judgement'`);
   only its questions are answered, counted and reported. Waiting on the
   S&TA with Part A.

## Done 2026-11-18: day and night on the Ceiling & sky card (the maintainer, 2026-11-16)

The hourly wind chart has shaded its night hours since 2026-10-03; the
Ceiling & sky card's strip and day blocks had no such mark, and the
maintainer asked for the same. Built 2026-11-18: `spanIsNight`
(src/domain/sun.ts, pure, beside `nightIntervals`) calls a column or slot
night when the middle of its span falls between the drop zone's sunset
and sunrise, so a span that straddles one goes by its greater part and
none is both. The shade is the hourly chart's (`--hc-night`), each night
column's title ends "· night", the card's note says what the dark columns
are, and no figure or flag changed. Tests pin the rule at the straddles
and the columns to `nightIntervals`; the fixture build was checked at
20:00Z and 05:30Z at 1280, 390 and 320 px
(docs/img/ceiling-sky-night-2026-11-18.png). Since the same day's rebuild
the card is day tables and the shading is on their cells and the band's
slots by the same rule.

## Settled: the visibility flag holds the reading to both 105.17 rows

Asked since 2026-09-23 (item 1 above, A8): the section's rows are MSL and
Brown's is at 1,182 ft MSL, so a 10,000 ft AGL exit is in the 5 SM row,
while the flag fired on the 3 SM row, the one a surface reading could be
held to without claiming more. The maintainer, 2026-10-31: **both**,
since a 10,000 ft AGL jump is above 10,000 ft MSL but hop-and-pops are
well under.

Done the same day. `VISIBILITY_ROW` is `'both'` (`src/config/thresholds.ts`):
the flag fires below 5 SM and its value says which rows the reading is
under, a comparison of figures and nothing more ("4 SM, under the 5 SM
row, at or above the 3 SM row"; "2 SM, under both rows";
`visibilityRowsUnder`). The guidance names each row's jump and carries the
DZ fact the 3 SM row rests on, dated and attributed as the round-reserve
fact is (`HOP_AND_POP_FACT`: hop-and-pop exits at LSPC are well below
10,000 ft MSL, the maintainer, 2026-10-31; confirmation asked on
`#citations`). The Ceiling & sky note and Settings say the same. A8 stores
its answers under a new key (`A8@both`) and asks two things, the reading
and the fact; verdicts given to the 3 SM wording stay reported under that
figure. An edited figure names no row. The two single-row settings remain
in `VISIBILITY_ROWS` with their own wording, and every test passes with
any of the three (checked by flipping it). No threshold is the app's.

## Page counts: back on the amelia-m site (2026-11-03)

Counting went in on 2026-10-31 (docs/page-counts.md, #245) to the
`amelia-m` GoatCounter site, which also counts the maintainer's personal
site. On 2026-11-02 she asked for the two to be told apart, and the
endpoint moved to `lspc-weather.goatcounter.com` (#257); the site did not
exist on the account (her browser showed "error 400: no site at this
domain" on 2026-11-03), so about a day of views was counted nowhere.
Moved back the same day. The two sites are told apart on the one
dashboard by path (the dashboard's views all start `/lspc-weather/`, the
personal site's `/`; "Filter paths" shows either alone); a dashboard of
its own needs a site made on the account first, then one line to change.
Not made.

The lesson: a change of endpoint to a host the sandbox cannot reach
(gc.zgo.at and goatcounter.com are not allowlisted) should ship only
after the site exists, or the doc should say the first view is the check.
Seen in the dashboard on 2026-11-03: the week to 2026-11-02 listed
`/lspc-weather` with 4 visits and `/lspc-weather/#pilots` with 2, so the
path from a reader's browser to the dashboard is proven. Nothing waits
here.

## Done: the Lincoln AI meetup deck, a page of the site (2026-11-11)

Drafted at the maintainer's word of 2026-11-10 under
`docs/talks/lincoln-ai-meetup/` (the contract, `talk.qmd`, a draft render
with claim references, the claims table and a reviewer agent's report,
whose four wrong figures and one unreproducible count were fixed the same
day). Merged and deployed the next day at her word:
`scripts/renderTalk.sh` renders `public/talk/index.html`, one
self-contained file (pandoc's reveal.js writer, since Quarto cannot be
installed in the sandbox); the footer links it ("How this was built");
the live-site check loads it and counts its slides; `tests/talkPage.test.ts`
holds the link, the file and the contract's identifier rules. Added
after the review at her word: a mock-up of a generic weather app (a
prop, labelled as one) and her text thread with her instructor (C30,
C31), then seven more slides (C32 to C37), the mock redrawn partly cloudy
to sit beside the thread's "low" clouds, the thread's three screens as
fragments, and the title "Trust, but verify" (her word, after "Built to
be checked"). The deployed deck was loaded in the sandbox's browser that
night (26 slides, the fragments, the club's link, every image decoding,
no console error). The club's link, skydivelspc.com, came from an Omaha
Magazine article and the club's email domain; the maintainer gave the
same address. A fresh review of C30 to C37 on 2026-11-12 (review.md,
"Fresh review of C30 to C37") found three slips, fixed that day: the old
point's ground is 1,145 ft, not 1,132; the mock's Sunday high was 70°
under "highs in the sixties"; the comparison runs nine times a day, not
eight.

Still hers: Mark Schulze's page as a screenshot file for the slide "One
of them, as it looks"; and two things under the contract's "Not shown"
line, that chat-3 shows metar-taf.com, a hostname the live site does not
name, and chat-2's NOAA link carries coordinates that are not the DZ's,
both in the screenshots as her instructor sent them.

## Reach the NBM's three-day bulletin for the Ceiling & sky card? (2026-11-12)

The maintainer asked why usairnet's ceiling forecast runs further out
than the card's. Answered in docs/usairnet-parity.md, "Why usairnet's
ceiling runs further out": usairnet's table is the NBM's three-hourly NBS
bulletin, 6 to 72 hours; the card's ceiling was the NWS gridpoint's,
about a day and a half, and its base row the NBM's hourly NBH, 25 hours.
The NBS file is on the bucket the relay already reads
(`blend.YYYYMMDD/HH/text/blend_nbstx.tHHz`, 29.6 MB), with a KPMV block
of the same layout (`data/parity/nbm-kpmv-nbs-2026-11-12-01z.txt`).

**Built the same day at her word** ("add it but let's try out a couple
layouts"): the relay's `/nbm/KPMV/nbs` path, the app's `nbs` source, and
four trial layouts (`days`, `horizon`, `continue`, `strip`;
docs/nbm-lowest-cloud-base.md, "The three-hourly bulletin, three days
out", a phone screenshot of each under docs/img).

**2026-11-18, her word: "I think we need to do more work on the
layouts."** The four were screenshotted at three widths and two clocks
and read three ways: docs/ceiling-sky-layout-review.md (the problems in
order of weight, the heaviest that the band filled from the ground to the
base so a 26,000 ft base drew the darkest column; three mock-ups under
docs/design/ceiling-sky/), docs/data-viz-notes.md (twelve principles with
sources, applied to the card) and docs/cloud-forecast-layouts-elsewhere.md
(usairnet, NWS, aviationweather.gov, MDL and Mark Schulze's pages, loaded
at 390 and 1280 px; docs/img/survey-*). Where the three agree: one block
per local day with the same hour in the same column; a figure in every
height slot with a word for none; night behind the data; the band drawn
the right way up; larger figures (the strip's were about 9 px); the
source named on each row; no chip, colour, icon or sky word that grades
an hour. **Built the same day at her word** ("merge it and build your
recommendation"): the day table (A) with the cloud profile (B) as its
heights row and the hourly strip folded in; C's one-line day summary left
out for want of a wording held to figures. The four layouts, the strip,
its toggle and `VITE_THREE_DAY` went; `src/domain/skyDays.ts` and
`CeilingSkyDays.tsx` replace them; docs/nbm-lowest-cloud-base.md has the
shape.

**Read again the same day** (docs/ceiling-sky-rebuild-review.md): of the
eleven earlier problems, seven fixed and four partly; seven new, each
verified and fixed the same day (same doc and
docs/nbm-lowest-cloud-base.md, "Read again the same day"): one bulletin
per band column and base cell, a top-edge strip for a ceiling at or above
12,000 ft, "12a" under 360 px, rows only where a day has figures, one
"ends" line for the whole card read over the whole list (an end at local
midnight was unnamed), today as its hours alone from 6 PM, the NWS line
across the column and the base bar narrower.

Open, hers: the card's height (about 1,950 px at 390 px with today's
hourly open; the key under the tables is 650 px of it, the card's largest
single piece); the one-screen answer per day (C), which the tables still
do not give without scrolling where only the NWS forecasts a ceiling; and
what figure-only wording a day summary would carry ("lowest base 2,400 ft
at 3 AM; no ceiling" is figures; "clear" is not).

## Issue #297: Open-Meteo 503 under the live-site check, 2026-11-11

The run after the parity summary's deploy (20:07Z) failed Jumpers at 1280
and 320 px on both loads: the Winds aloft card's fetch got HTTP 503 from
api.open-meteo.com; every other page and the late-evening leg passed, and
Open-Meteo answered 200 again at 21:50Z. Nothing in the code; #297 is the
maintainer's to close (docs/live-checks-tally.md, "Since the tally").

Again 2026-11-24, the run after #317's deploy (run 45323219653, 03:59Z to 04:16Z): Jumpers at 1280 px failed on both loads, the winds request to api.open-meteo.com timing out from the runner (`net::ERR_TIMED_OUT`, four tries a load); the other 23 page and width combinations and the late-evening leg passed, a comparison run on a runner had its answer at 04:06Z, and Open-Meteo answered the sandbox in 0.15 s at 04:20Z. Nothing in the code: #317 changed the comparison script, not the app's request. Since 2026-11-23 the winds have no fallback, but the one they had could only fail, so the check reads an Open-Meteo outage as it did before. The check after the next deploy (#319, 2026-11-24, run 45344885971) passed on both legs.

A third time, 2026-11-25, the run after #330's deploy (run 45605983522, about 11:40Z): Jumpers at 1280 and 390 px failed on both loads, the same winds request timing out from the runner (`net::ERR_TIMED_OUT`, four tries a load); the other 28 page and width combinations passed, the two pages #330 changed among them, and so did the late-evening leg. #330 touched no dashboard request. Dispatched once more at 11:50Z (run 45608070566): every page passed at every width on both legs. The check commented on #297 again; still hers to close.

## The outlook's daily gust maximum: one request, the address refused (2026-11-12)

Open since 2026-10-09 (docs/surface-wind-sources.md, "What changes, and
how often"): Open-Meteo's hourly gust at the DZ is the 15-minute step on
the hour, so it behaves as the last quarter hour's maximum, and over the
three-week sample sat below the hour's largest 15-minute gust at 285 of
466 hours, by up to 6.8 kt. The 10-day outlook's `wind_gusts_10m_max`
(the Daily forecast card's "g") is built from those hourly values, so a
day's figure may sit under the day's largest 15-minute gust. One request
would show it: the outlook's daily fields with `hourly=wind_gusts_10m`
and `minutely_15=wind_gusts_10m` in the DZ's time zone (five variables,
one call), and a count per local day of the daily maximum against the
largest of its 24 hourly values and 96 quarter-hour steps. Whatever it
finds changes no flag: the figure is Open-Meteo's own, under no limit,
and a finding would be a note beside it.

Tried from the sandbox on 2026-11-12 at 06:56Z, the session's first
Open-Meteo request: `429`, "Daily API request limit exceeded", with
`X-RateLimit-Limit: 10000.0`, `X-RateLimit-Remaining: 0.0`,
`X-RateLimit-Window: 86400` and `X-RateLimit-Reset: 1794528025`
(2026-11-13 00:00:25Z). So the shared address had spent its day on
requests that were not this repo's, the third such day (2026-09-23,
10-10, 11-12) and the first with the limiter's headers. The reset 25
seconds past midnight fits the reading that a client's day window rolls
from its first request ("Done: counting this browser's Open-Meteo
calls", below): an address busy around the clock has a first request
moments after its last window ends. Not retried (the convention). Still
to do, on a day the address has quota or as a step of a run on a runner.

**2026-11-13, refused again** (the maintainer asked why): one request at
17:02Z, the same 429, reset 1794614444 (2026-11-14T00:00:44Z), a window
opened when nothing of this repo was running. Four days in all. Runners
have their own addresses and have never met it; readers' browsers call
from their own. The one way to a quota of the sandbox's own is a key on
Open-Meteo's paid tier (counted per key), a cost and the maintainer's
call. Until then Open-Meteo work from here runs on a runner.

**2026-11-19, refused again** (the maintainer asked whether we hit the
limit): the rebuild review's live load at 1280 px got a 429 about 19:00Z,
the session's live-card captures at 21:00Z and 22:00Z drew the card with
no Open-Meteo row, and a one-variable request at 21:01Z answered 429 with
reset 1795132821 (2026-11-20T00:00:21Z), the same shape. Not us: this
repo's requests from the sandbox over the two days were a few Playwright
card loads, some tens of calls against 10,000. Five days in all (09-23,
10-10, 11-12, 11-13, 11-19).

A sixth, 2026-11-25: 489 of 10,000 left at 05:21Z, and by about 11:15Z the Previous Runs API answered 429, `X-RateLimit-Remaining: 0.0`, reset 1795651228 (2026-11-26T00:00:28Z); the Historical Forecast API answered 200 a minute earlier, by another address of the pool or its own count, not worked out. The day's Open-Meteo fetch ran on a runner instead (run 45603101195).

**How the sandbox hits the limit, worked out 2026-11-19** (the maintainer
asked why and how). The sandbox leaves by a pool of addresses, not one.
Cloudflare's `/cdn-cgi/trace` on any host it fronts answers with the
client's address, and two allowlisted hosts are on it
(developers.cloudflare.com, the relay's workers.dev domain): thirty
requests a moment apart at 21:08Z left by eight addresses,
160.79.106.145, .147, .148, .149, .150, .151, .152 and .159. Open-Meteo's
limiter counts per IPv4 address (docs/open-meteo-terms.md,
`RateLimiter.swift`), so each address has its own 10,000 and its own
window, and six probes at 21:01Z and 21:09Z answered 429 with four
different reset seconds (00:00:01Z, :21, :24 and :32 on the 20th): at
least four addresses spent, each window reopened within half a minute of
the last ending, and no probe found an address with quota left (one was
cut off by the proxy, "Connection reset by peer"; a 429 costs nothing).
A pool of eight at 10,000 each is tens of thousands of Open-Meteo
requests a day from whoever else shares it. Whose the 160.79.106.0/24
range is was not read from here (no reverse record, no whois tool,
docs.anthropic.com not allowlisted); it is the egress every cloud session
on this platform shares, as far as the sandbox can see.

**Probed 2026-11-20 at 01:36Z**, the session being awake: three
one-variable requests all answered 200, cost 1.0, and the tightest window
reported was the minute's (600; remaining 599, 596, 595; two reset
seconds, so two addresses), so the day window on those addresses had more
than 99% left 96 minutes after the reset: the pool's day spend was under
about 70 calls. The quota is not burnt steadily; a window that reopens
seconds after midnight needs only one request then, and the 10,000 can go
in one bulk job later in the day. When it goes is unmeasured: a probe
every few hours on a day the session is awake would show it (a scheduled
wake for it was declined by the session's permission check on
2026-11-19). A runner cannot measure it. What would end it: the paid key
above; it goes in the query string (`apikey=`), which the session's
credential store cannot inject (it sets headers), so it would be an
environment variable the scripts read, never committed.

## The project profile: a draft, with lines to confirm (2026-11-23)

The maintainer, 2026-11-23: "Y to attribution trailers and draft a project profile". The draft is `.agents/project-profile.md`. Her yes on commit trailers is recorded there. Settled the same day: `CLAUDE.md`'s Copilot line now follows the global rule (hosted bots only when asked by name). Waiting on her, each marked in the file: whether the yes also covers the PR footer and the GitHub comment footer; that the repository is classed as holding no work data; whether pushing and merging are delegated after a clean local review; the README's "Built with AI" section, added 2026-11-23 at her word, where the description of her own part is the agent's wording; hard-wrapped or one-line Markdown paragraphs; adding a `.gitattributes`; `_scratch/` in `.gitignore`.

## Dropped: the FD winds fallback (2026-11-23)

The maintainer, 2026-11-23: "Drop the FD fallback". Done that day: the fetch, the bulletin parser, the `nws-fd` source, `SITE.fdWindsStation`, the cards' fallback branches and their tests are gone; the winds cards have one source and say "none loaded" without naming a second. The bulletin itself stopped: IEM's archive of NCEP's text products (`/api/1/nws/afos/list.json?cccc=KWNO&date=`, read 2026-11-23) holds FD1US1 four times on 11-02, twice on 11-03 (last entered 08:01Z) and none on 11-04 or 11-23, the Alaska, Hawaii and Canada bulletins stopping with it and only the Pacific ones (FBOC) going on; api.weather.gov lists the same. The code ran the fallback under Node that day: null after 11 requests. To restore it, the parser and fetch are in the history before this change.

The cause, read 2026-11-23: NWS Service Change Notice 26-47, "Termination of the NAM, SREF, HREF, HiresW, and NAM MOS: Effective Nov 3, 2026" (the updated issue of 2026-11-05, NOUS41 KWBC 051545 AAD; the PDF at weather.gov/media/notification/pdf_2026/SCN26-47_Retirement_of_NAM_SREF_HREF_HiresW_NAM_MOS_aad.pdf and the same text in IEM's archive, pil PNSWSH). NCEP discontinued the NAM at 12Z on 2026-11-03, replaced by the RRFS (SCN 26-48), and the notice lists under "WMO headers discontinued for NAM" `FB(US|AK|HW)3[135789] KWNO` and `FBCN3[135] KWNO`, the winds-aloft bulletins, and the older `FDUS`, `FDAK`, `FDUE`, `FDUM`, `FDUW` and `FDCN` headers from KWBC. It names no replacement bulletin and gives no reason particular to it: the bulletins are there only as headers "discontinued for NAM", the model they were made from. They were not in the notice's first three issues (2026-07-06, 09-09, 10-02); the fourth, of 2026-11-05, two days after the last bulletin, was "Updated to list additional WMO headers terminated with this implementation". Neither list the notice links for what the RRFS does not carry over (`www.emc.ncep.noaa.gov/rrfs_info/nam_retirements.txt`, `nam_sbn_removals.txt`, read 2026-11-24) mentions them. aviationweather.gov's own answer the same day: `api/data/windtemp` returns 400, "Wind/temp tables have been discontinued with the retirement of the NAM model", citing the notice. So no host has it, and the relay cannot help.

The same notice points to SCN 26-89 (2026-10-02) for the National Blend of Models: from the 12Z run of 2026-11-03 the NBM's NAM and HiresW inputs are replaced by the RRFS and REFS, over CONUS among others, and one dry-thunderstorm probability product is dropped; its text bulletins go on. That is the cycle at which the NBH header lost its version token (docs/nbm-lowest-cloud-base.md), and it means the NBM cloud base on the Ceiling & sky card, and the NDFD forecasts the error pages archive, straddle a change of input models on that date.

The Lincoln AI meetup deck was brought up to date the same day at the maintainer's word (below); the deck as given is in the history at 60e8b95.

## The RRFS: usable through Open-Meteo, not as a second source; logged beside the default (2026-11-24)

The maintainer, on the model that replaced the NAM: "can we use this?" Read 2026-11-24. NOAA runs the Rapid Refresh Forecast System hourly at 3 km and distributes it as GRIB2 on pressure levels and BUFR station soundings on NOMADS (`pub/data/nccf/com/rrfs/prod/`, listed that day; SCN 26-48), with no text bulletin, so a browser cannot read it and the relay would have to decode GRIB2 or BUFR: a project, not a fallback. Open-Meteo already serves it: its page for the endpoint this app calls is now "GFS & RRFS Forecast API" (open-meteo.com/en/docs/gfs-api), listing RRFS CONUS (3 km, hourly, 84 hours, updated every 6 hours) and RRFS North America (13 km) as selectable models (`ncep_rrfs_conus`, `ncep_rrfs_north_america`), and warning: "The HRRR weather model will be discontinued in the future with the release of RRFSv2. The NAM weather model will be discontinued at the end of November 2026 ... Please migrate to the RRFS models." So the RRFS can be asked for by name, but from the same host as the winds the app already reads: a second model to set beside the first, not a second source for when Open-Meteo is down.

What it touches here: the winds request names no model, so it takes Open-Meteo's default. Checked 2026-11-24 about 03:20Z, at her word, with the app's own request sent four ways from the sandbox (about 80 of the address's calls): the default was identical to `ncep_hrrr_conus` and to `gfs_seamless` at 960 of 960 hour-levels (48 hours, twenty pressure levels) and to `ncep_rrfs_conus` at none, so the default does not draw on the RRFS yet. The RRFS served all twenty pressure levels for all 48 hours and the 10, 80 and 120 m winds, not the 180 m one (the default has it; the HRRR by name has 10 and 80 m only). For that one hour the RRFS table was within 15° and 5 kt of the default from 500 ft up, 24° off at the surface in a 4 kt wind.

Logged from 2026-11-24, at her word: every comparison run also asks the RRFS for the same hour and records its table minus the default's, row by row, with the model's run (`rrfs` on the record, `RrfsLog`; `rrfsLogOf` in src/domain/modelCompare.ts, `levelDiffs`; scripts/schulzeCompare.live.ts), so the size of the change is on file before Open-Meteo drops the HRRR. One more winds request a run, on the runners' addresses. The first full record, 04:03Z that day: the RRFS run served was the 18Z one, available at 03:02Z, nine hours after its start, where the HRRR is hourly. The plan is docs/rrfs-comparison-plan.md (2026-11-24, at her word). Built the same day at her go-ahead: the RRFS's 10 m wind in the surface-wind sampler against KPMV (record version 3, a fifth row on `#wind-errors`), a daily check that opens one `model-switch` issue the day the default stops being the HRRR, and both models' cloud cover on the comparison's record. Built 2026-11-25 at her word ("Build the forecast model comparison steps that are outstanding"): the RRFS rows on `#parity` (a panel under the Schulze one, shown as they come, 11 runs so far), the 500 ft row's reading (it moved less than its neighbours: 5° and 1 kt at the median against 10° at the surface and at 1,000 ft) and the RRFS's archived 10 m wind on `#wind-errors`, each row beside the default model over the same hours (2026-09-26 to 11-22: at the start of run the RRFS's speed a median 2 kt over KPMV against the default's 1, its direction 11° against 6°). Figures and files are in the plan's steps 2, 5, 6 and 7. Found on the way: Open-Meteo's RRFS cloud cover read 100% in all nine logged hours, the default's 17% to 100%. Set against KPMV's sky on 2026-11-27 at her word (an agent's work, re-run and checked; data/parity/rrfs-cloud-vs-kpmv-2026-11-27.md): not stuck, since it read 81, 38, 16, 7 and 0% in later hours, and over 13 paired hours each model's total sat on the same side of 5/8 as KPMV's ceiling in 5 of 6 ceiling hours; the two differ in which band they put a 6,000 to 12,000 ft deck in (the plan's step 5). Left for her in the plan: a Data health line for the switch, splitting the error pages at 2026-11-03, what to do when the default switches, and that cloud-cover reading.

## The session's environment: hosts and wildcards restored (2026-11-23 and 11-24)

Read with `get_environment` that day: the session runs in the personal environment "sandbox" (107 hosts, shared with other projects), which had `api.weather.gov` and `radar.weather.gov` but not the `*.weather.gov` wildcard, and none of aviationweather.gov, NOAA's raw-file host, `gml.noaa.gov`, USPA, eCFR, the FAA's sites, usairnet, markschulze.net, the Naval Observatory or the NOAA S3 buckets, all of which CLAUDE.md lists. The maintainer: "I may have removed them by accident." Restored the same day on her approval, as exact hosts (`update_environment` takes no wildcard): `aviationweather.gov`, `www.weather.gov`, `forecast.weather.gov`, `tgftp.nws.noaa.gov`, `gml.noaa.gov`, `www.uspa.org`, `www.ecfr.gov`, `www.faa.gov`, `www.faasafety.gov`, `www.usairnet.com`, `www.markschulze.net`, `aa.usno.navy.mil`, `noaa-ndfd-pds.s3.amazonaws.com`, `noaa-nbm-grib2-pds.s3.amazonaws.com`; www.weather.gov and aviationweather.gov answered within a minute. The maintainer added `*.noaa.gov` in Settings the same evening; on 2026-11-24 01:08Z three NOAA hosts never listed by name (`www.emc.ncep.noaa.gov`, `www.nco.ncep.noaa.gov`, `www.ncei.noaa.gov`) answered. She then entered the rest in Settings, each wildcard with its bare domain: `*.weather.gov`, `*.aviationweather.gov`, `*.open-meteo.com`, `*.uspa.org`, `*.ecfr.gov`, `*.faa.gov`, `*.faasafety.gov`, `*.usairnet.com`, `*.markschulze.net` (read with `get_environment` 2026-11-24, 139 hosts; `digital.weather.gov`, `uspa.org`, `ecfr.gov`, `faa.gov` and `usairnet.com` answered). Open-Meteo is reachable again, so the rule against spending its shared quota from here matters again. Still hers to decide: a dedicated environment for this repository ("maybe we should have a dedicated cloud environment for this project?"). One named "LSPC" exists but holds another project's hosts, and a running session cannot be moved to another environment.

**The environment's setup script fails at every container build, hers to fix (seen 2026-11-22 and again 2026-11-25).** It exits 1 at its line 362, which makes the rules folder with a backslash in the path (`mkdir -p "$HOME/.claude\rules"`), so the next line cannot write into `$HOME/.claude/rules/` and the two copies of the constitution it would write after are missing from the session; the global rules file before it is written. The fix is a forward slash on that line. The script is 480 lines, past the 100 the session's tool can send, so it cannot be proposed from here: it is edited in the environment's settings.

## Done 2026-11-25: the page footer cut, and an About page (the maintainer: "this block is getting huge")

Of three options put to her she chose both halves: names only in the footer, and a small About page. The footer (`AppFooter`) is now the data credit, the pages' names and the sign-off: 62 words at 390 px where it had about 190 (the earlier figure estimated from the source, not counted). Each page's line of description, the full Open-Meteo statement of what the dashboard changes, and who makes the site and how are on `#about` (`AboutPage`, one list for both: `SITE_PAGES`). The footer still names Open-Meteo with its link and the licence's, and says its data are "reworked by this dashboard (how)", so the fact of the change stays in view on every tab and does not rest on a reading of the licence: creativecommons.org answered the sandbox's proxy with a 403 that day, so CC BY 4.0's text was not read. Five new or changed tests, six breaks, each caught; fixture build in Chromium at 1280, 390 and 320 px: no link past the edge, the About page's three cards and seven links, no page errors. The live-site check loads `#about`. Merged with the Canopy tab and the jump-run image's scale as #325; the deploy and the live-site check passed (run 45526404691, its first with `#canopy` and `#about`), and the deployed site, loaded from the sandbox at 01:34Z on 2026-11-25 at 390 px, showed the Canopy tab's two cards and no weather list, the footer at 62 words, the About page's three cards and seven links, and the jump-run image at zoom 14 with 0.5 north in the frame.

## Done 2026-11-25: "Stats for nerds", a fold on five cards (the maintainer's rule: "important warnings stay out. details on data-source comparisons get hidden")

Built at her word, with her name for it (`NerdStats`, src/components/common/): one fold per card, closed, holding how one data source compared with another and how a figure is worked out. Surface wind: the six-month forecast-gust figures (112 words). Winds aloft: what makes Mark Schulze's table differ, with the link to `#winds-method` (66). Ceiling & sky: the NBM bulletins' detail, the cloud-cover comparison (its one-line brief dropped, since the fold repeats it) and the usairnet line, in one fold with what was already folded (256). Radar: how the marker was placed (23; "approximately" stays in view). Density altitude: the method and the match to the NWS calculator (75). About 370 words leave the Jumpers tab's view. In view as before: every warning, limit and source, what a report cannot show, the standing notes, the dated DZ facts and each Data line. The triage is docs/card-fold-triage-2026-11-25.md; the Sectional card's line was triaged to fold and left in view (two sentences on how its links work, not stats). Six new tests hold both sides (a comparison left in view fails, a caveat folded away fails; eight breaks, each caught); fixture build in Chromium at 1280, 390 and 320 px with every fold opened: nothing past the page, no page errors.

Also done that day at her word ("Fold as described"): two keys folded under "How to read this" (`ReadingKey`), since they are keys and not stats, as the Hourly wind card's key already was: Ceiling & sky's how-to-read paragraph (181 words) and what the TAF's group words and blank cells mean (53 on the fixture). In view on the TAF card: "Decoded from the text above", that a category is "not a jump rule", and "Not decoded". The "As Schulze" switch stays on the card. Two new tests, four breaks, each caught; every fold opened in Chromium at 1280, 390 and 320 px, nothing past the page. The cuts proposed on 2026-11-21 ran the same day ("Card wording", below). Read on the deployed site 2026-11-25 (390 px, each fold opened, one load a tab): Surface wind, Winds aloft, Ceiling & sky's two, Radar, the TAF's key and Density altitude, each closed on load with the text as built and no sideways scroll; the Winds aloft fold on live data read "1,165 ft, against the field's 1,182 ft". Not read: the Pilots tab's copy of the Winds aloft fold, since Open-Meteo refused the sandbox's address on that load (429) and the card draws the fold only with a table; it is the Jumpers tab's component.

## Layout options, mocked up for her (2026-11-25: "Mock up a couple options for new layouts using best practices for ux design")

Hers to choose; nothing built. docs/mockups/layout-options-2026-11-25.html draws three at phone size, sample figures: (A) a landing page of tiles, each opening a short page of two or three cards (the idea in the section below); (B) the page as it is, with a bar of five labelled icons that jumps between sections, at the bottom on a phone and a rail down the side on a wide screen; (C) a bottom bar of five short pages opening on "Now" (the flags and the surface wind), with a "More" menu for Pilots, Canopy and the pages behind the dashboard. Held in all three: the flags at the top of every weather page, an icon always with its word, five places at most, each place its own address. A puts the wind against the limit one tap from the plain address and two taps between sections; B changes least and leaves the page as long as it is; C is the largest change and gives short pages with the wind still first. Recommended to her: B first, as a step that C can grow from.

**Built 2026-11-25 at her word ("Build b first but for now let's launch it as an alternate view, possibly at a new address"): option B as a trial at `beta/`.** The same page, served again from `beta/` beside the site (the build copies the built page there; the app reads its address, `isBetaPath`), with a bar of five labelled icons that jumps to a section and marks the one in view: Wind, Aloft, Sky, Outlook, Radar on Jumpers; Now, Chart, TAF, Aloft, Radar on Pilots; none on Canopy. At the bottom of a phone, a rail on the left from 900 px. The standard address is unchanged and has no bar; the trial says it is one and links back. Ten tests, nine breaks, each caught; in Chromium at 1280, 390 and 320 px from the real `beta/` file: each tap brings its card to the top and marks its section, the footer clears the bar, the keyboard works it, no page errors. The live-site check loads `beta/` and holds that the bar is there and on no standard page. Run from the sandbox against the fixture build it passed every page at every width; against a build with the path test forced off it failed the trial page ("no bar"), and with it forced on it failed Jumpers ("no section bar on a standard page: Wind, Aloft, Sky, Outlook, Radar"). `LIVE_PAGES` now limits the script to named pages, for such a try. The standard page links the trial under its tabs on Jumpers and Pilots, keeping the tab (`TrialNote`; her word: "yes link, probably at top"), and the live-site check holds both links (tried on a build without the standard page's: Jumpers failed, "no link"). Not built: sections as addresses (the `#` is the tab). Merged as #326 with the folds; the deploy and the live-site check passed (run 45552982731, its first with `beta/`, every page at three widths on live data), and the deployed site, loaded from the sandbox at 05:21Z on 2026-11-25 at 390 px: the standard page has no bar and links `beta/`; the trial at `…/lspc-weather/beta/` drew the five places, each tap brought its card to the top and marked it, Pilots kept the trial's address with its own five, no page errors; "Stats for nerds" was closed on Surface wind, Ceiling & sky and Radar, and "How to read this" on Ceiling & sky. Not read there: the Winds aloft card's fold (its table had not loaded on that read, and no further loads were made, since Open-Meteo's count for the sandbox's shared address was down to 489 of 10,000).

**The trial's address, settled 2026-11-25:** `…/lspc-weather/beta/` (her word: "nevermind go with /beta"). She had asked about `…/lspc-weather-beta/`; on GitHub Pages that is a second repository of that name with Pages on and a deploy credential, which would also make a staging site for unmerged work. Not set up; the idea stands if she wants one.

**Adopted 2026-11-27 at her word ("Move beta to the main page. I and an instructor looked at it"):** the section bar is on the standard page's Jumpers and Pilots tabs; the path test, the build's copy to `beta/` and the line linking the two layouts are gone, and `beta/` holds a small page that sends a saved link to the dashboard with its tab. Fixture build in Chromium at 1280, 390 and 320 px: the bar on both tabs and on no other page, each tap bringing its card to the top and marking it, the footer clear of the bar, old links landing on the right tab, no page errors; `scripts/liveSite.ts` passed every page at every width, and failed Jumpers ("the section bar drew: no bar") on a build with the bar switched off. Merged as #334; the deploy and the live-site check passed (run 45955780834), and the deployed site, loaded from the sandbox at 390 px on 2026-11-27: the standard page drew the five places with no trial line, and `beta/#pilots` landed on `#pilots` with that tab's five; no page errors.

**Option C, her question the same day:** "Can we condense the flags into a single expandable bar at the top of each version c page?" Answered yes, on a condition this app's rule sets: the closed bar has to name each flag that is firing (its level, what it is about and the figure), and with none firing say what the list does not cover; the rule behind each flag and its source can open from it. A bare count or a coloured dot would hide a warning behind a tap. Built 2026-11-30 at her word ("Build option C at beta with the expandable flag bar"), below.

**Option C, a trial at `beta/` since 2026-11-30.** Five pages on a bottom bar (a left rail from 900 px): Now (Surface wind, Hourly wind, Current conditions, Settings at its foot), Aloft (Winds aloft, Drift), Sky (Ceiling & sky, Precipitation, Radar), Outlook (10-day, Daylight) and More (Pilots, Canopy, the pages behind the dashboard, Data health with the Refresh button). The flags are one bar at the top of each weather page, open on Now and closed elsewhere; closed it names each flag with its level and figure and keeps the list's caveats in a clause each. The standard address is unchanged and does not link the trial; the trial links back, keeping the tab. The redirect page at `beta/` from 2026-11-27 is gone, since the trial is there again. Twenty new tests, each seen to fail with its code broken (twenty-one breaks in two rounds); fixture build in Chromium at 1280, 390 and 320 px, moving between all seven pages and an unknown address in one tab: each page drew its own cards and marked its place, the bar opened and closed by tap and by keyboard, no sideways scroll, no page errors; `scripts/liveSite.ts` passed every page at every width and failed the trial's three checks on a build with the trial switched off. Measured at 390 px on the fixture: the first card starts 668 px down on Aloft (header 171, disclaimer 229, flag bar 167 with two flags), against 1,312 px on Now with the flags open.

Merged as #335; the deploy and the live-site check passed (run 46472908055), and the deployed trial, loaded from the sandbox at 390 px on 2026-11-30 on live data: Now drew its three cards with the flag bar open, Aloft the two that share an hour with the bar closed and naming its one flag ("Forecast wind 11am to 12am, to 23 kt") and the report's age, More and Canopy no flag bar, each place marked, no page errors; the standard page carried none of the trial's pieces.

Open with her, from building it: (1) settled 2026-11-30: the disclaimer is in full until "Got it", then one line, in both layouts (the section below); (2) settled 2026-11-30 ("y for now" to the About page only): `#about` has a panel, "A layout on trial", linking `beta/` and saying it may change or go; the dashboard, its footer and the list of pages do not link it (two tests, three breaks; in Chromium the link opened the trial at the three widths); (3) Data health and Refresh are on More only; (4) Pilots is still one long page, opened from More, with no bar of its own sections; (5) the profile and unit switches are in the header of every page, 171 px on a phone. (6) the Pilots list's note still says the jumper limits "are on the Jumpers tab", which in the trial is the Now page.

## Done 2026-11-30: the disclaimer in full until "Got it", then one line (the maintainer: "this", of four forms, and "both I think" of the two layouts)

The banner above the flags (`DashboardDisclaimer`, both layouts, every tab) shows in full until the reader taps "Got it", then as one line with "Read in full"; the weather is in view under it throughout. The line keeps: in development and not endorsed by USPA or LSPC, that it does not decide whether it is safe to jump, and that observations are from KPMV, about 11 mi ENE, not from the field. The tap is kept in the browser only (`lspc:disclaimerSeen`) and stops holding when the note's in-view words change (`DISCLAIMER_WORDING`, pinned to the words by a fingerprint test) or after 30 days (`src/domain/disclaimerSeen.ts`); storage refused, an unreadable record or a clock behind the tap all show the note in full. Measured on the fixture build in Chromium with DejaVu Sans: 290 px in full and 97 px as the line at 390 px wide, 350 and 112 at 320, 140 and 52 at 1280; the trial's Sky page's first card starts 521 px down after the tap against 714. Checked in the browser at the three widths on both layouts: the tap, the reload, the other layout and tab, "Read in full" and back, the keyboard, 29 and 30 days on, a record on older words, storage refused; no sideways scroll, no page errors. Eleven new tests, each seen to fail with its code broken (eighteen breaks in two rounds). The live-site check now fails when a first visit gets the short line (seen to fail by name on a build broken that way). Merged as #337; the deploy and the live-site check passed (run 46488701680), and the deployed site, loaded from the sandbox at 390 px at 19:01Z on 2026-11-30 on live data: the standard page in full with "Got it" on a first visit (275 px in the sandbox's font), the line after the tap (82 px), the trial's Sky page the line too and still so after a reload, the jump-run image's eight tiles drawn with the ring orange and the cross blue, no page errors.

Open with her: (1) settled 2026-11-30 ("go with 90"): the tap holds 90 days, not the 30 it shipped with (#343; on the deployed site at 02:32Z on 2026-12-01 a tap 60 and 89 days old still gave the line and one 91 days old the full note); (2) the line says "not endorsed by USPA or LSPC" where the full note says "not endorsed or approved by USPA, LSPC, or any licensed professional", and drops "verify each against its source" and "confirm with the S&TA and the pilot in command" until "Read in full": the wording I described to her before she chose, but she has not read the line itself; (3) a shared tablet at the DZ shows the line to everyone for 90 days after one tap. (4) She asked for the arguments for and against a time limit at all (answered in chat 2026-11-30: for, shared devices and a season away; against, a figure of the app's own and a note that returns on a reader who has read it; a middle course is no limit but the wording date); settled with (1), a limit of 90 days. (5) Settled 2026-11-30 ("y"): her remark that "any licensed professional" is loose, since a licensed skydiver is not who it means; the full note, `#about`, `#citations` and the README now say "instructor or S&TA", and `DISCLAIMER_WORDING` moved to 2026-12-01 (the UTC day of the change), so a reader who tapped on the old words sees the note in full once more.

**2026-12-02, the button (the maintainer: "Make the got it button bigger and make it say something clearer like acknowledge and dismiss for 90 days").** It reads "Acknowledge and dismiss for 90 days" (`DISCLAIMER_ACK_LABEL`, src/domain/disclaimerSeen.ts, the days being the period's own figure), at the page's body size, bold, 48 px tall, on a row of its own and the full width of a phone; under it: "This shortens the note to one line in this browser. The full note returns after 90 days, or sooner if its words change.", since "dismiss" alone would say the note goes. The button and that sentence are outside the wording fingerprint, so `DISCLAIMER_WORDING` did not move and nobody who had tapped is shown the note again. Measured in a browser on the fixture build, both layouts: one line of 48 px at 1280 and 390 px, two lines (66 px) at 320 px and at 390 px in the runner's wider font, no page wider than its viewport; the tap, the reload and "Read in full" behave as before. Before, the button was 62 by 31 px in the note's 12.8 px type; the full note went from 275 to 328 px tall at 390 px, 335 to 406 at 320 and 140 to 178 at 1280 (the committed version built and measured the same way). The live-site check reads the button by the same constant.

## Done 2026-11-30: the sign photo's link moved off the header (the maintainer: "move it")

Asked whether "Photo of the posted sign (undated)" should go to the footer or a docs page; my answer was neither, and she took it. The link is now beside the source of a waiver tier's limit on the Surface wind card ("Caution and gust ceiling: LSPC Waivered Wind Limits (photo of the posted sign (undated))") and on `#citations` beside the request to confirm the transcription (`WaiverSignLink`); the header no longer carries it. Six tests in tests/waiverSign.test.ts, each seen to fail with its code broken (six breaks); fixture build in Chromium at 1280, 390 and 320 px: one link, on the Surface wind card, with a waiver tier chosen and none on USPA BSR, the photo served as a JPEG, no sideways scroll. Merged as #338 with the About page's trial link and the "instructor or S&TA" wording; the deploy passed, and the deployed site, loaded from the sandbox at 390 px at 00:28Z on 2026-12-01: a browser holding a tap on the 2026-11-30 words got the note in full, opening "not endorsed or approved by USPA, LSPC, or any instructor or S&TA"; the sign link on the Surface wind card with a waiver tier and not in the header, the photo served; the link on `#citations`; `#about` saying "no instructor or S&TA has reviewed them" and its link opening the trial; no page errors. The live-site check for that deploy passed later (run 46544519237).

## Seen 2026-11-30: GitHub's error page in place of the ceiling-errors page

The maintainer's screenshot, about 18:40Z: GitHub's "unicorn" page at `ceiling-errors/index.html`. It is GitHub's own answer for a server fault, not a page of this site. From the sandbox at 18:42Z the site's home, `ceiling-errors/`, `beta/` and `parity/summary.json` each answered 200 in 3 of 3 fetches, with the page's own title; the last deploy and live-site check (17:39Z and 17:41Z) had passed, and a Forecast keeper run queued at 18:23Z was still pending. Not checked: GitHub's status page (not reachable from the sandbox).

## Done 2026-11-30: "At the DZ", the club's own pages as links (the maintainer: "some lspc links")

Asked first as "Idk why we don't have the burble manifest on my lspc page": nothing in the repository mentioned Burble or any page of the club's. She then gave four links: the club's website, the Burble storefront, Facebook and Instagram. Built: a config list (`src/config/dzLinks.ts`) drawn as a card, "At the DZ", on `#about` and on the trial layout's More page (`DzLinks`), each link opening outside the site, a line saying they are the drop zone's pages and nothing on them is copied, no card when the list is empty, nothing added to the footer. Four tests, six breaks each caught; fixture build in Chromium at 1280, 390 and 320 px: the links on both pages (three when checked; the club's website was added after, from the same list), none on the dashboard, no sideways scroll.

Open with her: (1) there is no manifest link to add: by her word of 2026-11-30 the manifest "seems to be only available via the burble me app". She had pasted `https://burblesoft.com/login/me` with no words; I took it for the manifest link and put it on the list as "the club's manifest" (#341), she said it is not, and it came out the same hour. She then pasted the app's two store pages (Google Play and the App Store), which are on the list as "BurbleMe app (Android)" and "(iPhone)" with "Burble's app; the club's manifest is in it, not on a web page": my reading of two bare links after her sentence, and her "seems" printed as a plain statement, both for her to correct. Neither store page was opened from the sandbox. Merged as #342 (the sign-in entry, live from #341's deploy at about 01:15Z, came off with it); the deploy passed (run 46552329999) and the deployed `#about`, loaded from the sandbox at 390 px at 01:20Z on 2026-12-01, lists six links (the club's site, the two app pages, the storefront, Facebook, Instagram) and no sign-in. GitHub's live-site checks were slow that evening: #340's ran an hour late and passed (run 46550744630), #341's was cancelled when #342's deploy superseded it, and #342's passed (run 46552530164); (2) whether a manifest link, once given, also gets one place on the dashboard, since the footer is not to grow; (3) settled 2026-12-01Z once she had allowed the hosts: skydivelspc.com answered as the club's site (its title), the storefront as "Lincoln Sport Parachute Club - Gift Cards", and the club's site links the storefront, Facebook and Instagram at the addresses she gave; the two social pages themselves were not opened, and no daily check watches the list. The club's site also links two Burble booking pages (`bookings.burblesoft.com/index/6743/18` and `/21`) and no manifest: for her, whether either booking page joins the list. Merged as #340; the deploy passed (run 46550503568), and the deployed site at 390 px at 01:07Z showed the four links on `#about` and on the trial's More page, each opening in a new tab, and none on the dashboard.

## Done 2026-11-30: a Share page with a QR code (the maintainer: "a button or link available on all pages to open a qr code to share the main link", and "track how often the share is used")

Built by an agent under a contract she saw (a page, not a pop-up; the footer, not the header; the main address; the code made once by a dev-only library she approved), on its own worktree, then merged here onto the trial layout and read. `#share` draws the code for the main address with the tag `?ref=qr`, black on white, with the plain address under it; it is in the footer's list, on `#about`, on the trial's More page and at the foot of each page that renders in place of the dashboard. GoatCounter counts the page as `/lspc-weather/#share` and a scan as the referrer `qr`, with no new counting code. Checked here on the merged tree: the four gates (1,558 tests), no QR library in the bundle, the code decoded from my own screenshots at 1280, 390 and 320 px to the tagged address, and every page passing `scripts/liveSite.ts` on the fixture build. Merged as #336; the deploy and the live-site check passed (run 46476049480), and on the deployed page, loaded from the sandbox at 390 px that day, the code decoded to the tagged address, the link under it was the plain one, and the dashboard's footer listed "Share this site".

Waiting on her: (1) nobody has scanned it with a phone; a decoder reading a screenshot is not a camera. (2) After the first scans, whether GoatCounter lists the referrer `qr` and the page `#share`; neither has been seen there, and a scan from her own phone counts unless that browser is opted out. (3) `qr` counts visits that arrived by the code's address, so an address copied onward after a scan counts too. (4) Choices made without her: error correction M (33 modules a side), the sentence "counting sets no cookies", the page's place in the footer list, and a footer on `#about`, which had none. Not built: a print layout for a paper sign, and the link on the two static pages (ceiling errors, the talk).

## A landing page of tiles? (the maintainer, 2026-11-24: "might make a landing page like the axis one has")

An idea, not a decision. AXIS's home is a grid of tiles, one per tool (docs/axis-conditions-tool.md). Here it would be a page of tiles for what the site already has: the Jumpers and Pilots tabs, exit separation and drift, wing loading, USPA's Canopy Risk Quotient (an outbound tile), the citations page, and the research pages (`#parity`, `#wind-errors`, the ceiling-error page). To settle before any of it is built: whether it replaces the dashboard as what the plain address opens (readers come for the wind first, and the Surface wind card is first on purpose) or sits at its own hash; which tiles; and whether a tile may show a live figure or only a name (a figure on a tile is a second place for every caveat the card carries).

## AXIS Flight School's tools, beside this app (2026-11-24)

At the maintainer's word, docs/axis-conditions-tool.md: what AXIS's pages for Skydive Arizona read and show that this app does not, to inform decisions here and not to copy (her word the same day; the doc's "What it suggests for this app" is the reading), from twenty-five screenshots she sent (and the conditions page itself, opened later that day once she had allowed `axis.tools`). Sources this app lacks: NOAA's rucsoundings for the winds (not read, the host reset the connection twice), a weather station at the field through Weather Underground, and the DZ's manifest. Built 2026-11-24 at her word: exit separation on the Drift card (below, "Done 2026-11-24: exit separation"). Waiting on her, in the doc's order: a moon line, if LSPC runs night jumps; a station at the field; heat index and a "a report cannot show a changing wind" sentence. Done 2026-11-24 at her word ("link this page"): the Wing loading card links USPA's Canopy Risk Quotient page, uspa.org/canopy-risk-quotient, as USPA's own self-assessment and works no score (`USPA_CANOPY_RISK_QUOTIENT`); the quiz was moved, not retired (the doc's row has the sources), and the daily link check now opens the page, and fails on its old PDF address, which answers 200 with a 404 page. Merged as #323 after a local review (three findings fixed: the card's opening words, the issue text a failed link check opens, a doubled test pin); the deploy and the live-site check passed (run 45513773729), and the deployed card, loaded from the sandbox at 00:00Z on 2026-11-25 at 390 px, showed the paragraph and the link, which opened USPA's page (200, its title, no 404 page). And whether to find and read the SIM's wing-loading table for advanced canopies, which AXIS quotes as 6-10 B (`uspa.org/sim/6-10` served no section text that day), for a note on the Wing loading card. Not taken: "insignificant" gusts (a threshold of AXIS's own), wind chill aloft, AXIS's canopy size recommendation, the repack date, the draw generator and ChronoPrism (competition tools).

## A template repository for any drop zone (2026-11-22, reviewed 2026-11-23 and 11-24)

**2026-11-30: she wants to start a version for SDAZ** ("how's the plan for forking for another dropzone going? I'd like to start building a version for SDAZ"). Where the plan stands: a plan only; none of its phases 2 to 7 is built, and of its twenty decisions one (5) is settled. Put to her in chat, nothing started: the decisions a first instance cannot go without (1 the repository's name and home, 2 whether this repository becomes an instance, 12 how instances are made and updated, 13 commercial drop zones and Open-Meteo's non-commercial terms, 20 which layout it carries), who would publish it (her own page or the DZ's), and the facts only the DZ has (its points, exit altitudes, aircraft and jump-run speed, its own posted wind limits). This session's GitHub access is this repository alone, so a new repository is hers to create. Answered the same day: whose page it is, "just mine, if they like it they can adopt later", so her own unofficial page, non-commercial; an adoption by the DZ would reopen decision 13. She asked whether this repository has a licence: `LICENSE` is MIT, copyright hers, and GitHub reports MIT on a public repository (read 2026-12-01Z); `package.json` names none. She then asked whether to consider changing it (2026-11-30). Answered in chat, not decided, and not legal advice: keep MIT unless a particular worry says otherwise, and settle it before the template repository exists (the plan's decision 1), since that is when others start copying. What each alternative would buy: Apache-2.0, a patent grant and a duty to mark changed files; GPL or AGPL, changes shared back, at the cost of some DZs' willingness and on uncertain ground for code written mostly by an AI; a non-commercial licence, no business use, which would rule out most drop zones, SDAZ's own adoption included. Copies already taken stay MIT whatever is chosen later. A licence does not keep a fork to the app's rule against verdicts, and does not cover what the site shows from others (Open-Meteo's data, USPA's text). Her reason, the same day: "given the time and effort put in to development at this point". So the question is what she wants that effort to earn: credit (a visible line the template carries, which MIT's notice does not make visible), changes shared back (AGPL), or a say over business use (a non-commercial or dual licence). Two limits put to her: everything public to date stays MIT for anyone who takes it, and how far copyright reaches code written mostly by an AI at her direction is unsettled, so a restrictive licence may protect less than it reads; a lawyer's question if it matters to her. Hers to decide, before the template. Settled since (2026-11-30): what is public stays MIT ("fine"), and every instance's About page carries a visible credit, "built on lspc-weather by" her, linking this repository ("def do this"; written into the config contract's scope; its form is her "full name, linked to the repo"). She asked whether a stricter licence on the template could later be loosened to MIT "or agpl": yes to either, the owner of all the code can add a looser licence at any time, and that is the direction that can be undone; what cannot be taken back is a loose licence already given. Two conditions put to her: it holds only while every line is hers, so code taken in from other drop zones under the stricter licence would need their yes or an agreement up front; and the template starts from this MIT repository, so a stricter licence covers the template's new work, not what anyone can already take from here. Her lean the same day, not a decision: "leaning start the template all rights reserved". Two consequences put to her: (1) a public repository with all rights reserved can be read and not used, so no other drop zone could lawfully stand one up from it until she gives a licence or a yes to that drop zone; her own SDAZ page is unaffected; (2) the config work is contracted to happen in this repository, which is MIT, so the config system would be published under MIT before any template exists. If the new work is to be reserved, that has to be settled before phase 1: this repository's licence changed for what comes next, the work done in a private copy, or MIT accepted for the config and only the setup command and the template's packaging reserved. She asked why not change this repository's licence for new work (2026-11-30). Answered: nothing technical is against it, and it is the simplest of the three (one file, one repository, undone by loosening later). Its costs: lspc-weather itself stops being open source from that commit, which sits oddly beside a README and a talk that present it as built in the open; and the repository then holds two licences by date, so the boundary has to be marked (a tag on the last MIT commit, and a LICENSE that says which is which). What it buys is the config system and everything after, since the last MIT commit stays free for anyone to take and hand-edit. A middle course put to her: AGPL for new work, which keeps the project open and asks anyone who builds on it to share their changes, and can still be loosened to MIT later. She asked for the downsides of a private copy (answered 2026-11-30): two repositories to keep in step, the drift the cut-down route was chosen to avoid; a private repository cannot publish the site on her plan as it stands (GitHub's docs, read 2026-12-01: Pages "is available in public repositories with GitHub Free ... and in public and private repositories with GitHub Pro" and up), so either the public repository keeps deploying and falls behind, or the plan changes; Actions are free only for public repositories ("For public repositories, this usage remains free", same day), and this project's samplers run around the clock; the app's own links point into the public repository (`repoDoc`, the citations page's prefilled issue, the talk); and the page a reader loads carries the built code either way, so a private copy hides the source, its tests and its notes, not what runs. Her lean after that (2026-11-30): "let's go agpl from here on for this one? args against?" Against, as answered: some businesses will not take AGPL code at all, a commercial drop zone among them; the repository then carries two licences by date, to be marked with a tag on the last MIT commit and a note in the README; and code taken in from anyone else would be AGPL only, so it could not go into a template with rights reserved without their yes. None of them stops it, and it can be loosened to MIT later. Her answer the same day: "only", so AGPL-3.0-only for new work here. She asked whether to build a check for new versions of the licence; my answer, not chosen: no standing check (the AGPL has had one version since 2007, a new one would be news, and a check that never fires is one more to cry wolf), a dated note in the README instead, or at most a monthly look riding a workflow that already runs. Then a change of course (2026-11-30): "I think maybe a separate private for now repo is the way to go and pull updates from it into the lspc-weather one. that way I can decide template code license later?" Answered, waiting on her: it does defer the choice, but only if updates run one way, from lspc-weather into the private repository. Anything pulled from the private one into lspc-weather is published under lspc-weather's licence the moment it lands, which is the choice made. So: the config work happens in the private repository, which starts as a copy of this one and takes this one's changes as they come; this page stays as it is until she picks a licence, and the merge back is that day's act. The costs are the private copy's (above): the two drift for as long as the choice is put off, and each pull gets harder as the config work moves the same files. The AGPL change here is on hold with it: no licence file changed, no tag pushed. If she confirms, the contract's "this repository" becomes the private one, which is hers to create. She then asked whether the template plan and its notes could move to a new repository and that part of this one's history be force-pushed away (2026-11-30). Answered, nothing done: moving the files is easy and needs no rewrite (copy them to the private repository, delete them here in an ordinary commit that leaves a pointer). Removing them from history is possible and buys little: the plan has been public under MIT since 2026-11-23 (read from the log), GitHub counted 3,638 clones by 813 cloners in the fortnight to 2026-12-01 (its traffic API; most will be its own runners), a rewrite from that commit changes the id of 42 commits on `main` (GitHub's compare, 2026-12-01: 41 after `1d2eb27`, of 742; this entry first said 677, counted in the session's shallow clone, and that was wrong) while two workflows push to it (parity-summary, ceiling-data-refresh), the old commits stay reachable on GitHub through the pull requests' own refs until its support purges them, and the pull requests' titles and text name the plan regardless. What the plan and notes hold is intentions, not code, and it is code the licence question is about. A force-push to `main` is hers each time under the project's rules, and the sandbox may not be able to make one. Her next message settled the direction, as a question (2026-12-01): "leave the current version of lspc-weather as is, open/mit and move the rest to a private repo for now?" Read as: this repository keeps its MIT licence and its history, the AGPL change is dropped, and the template, config and SDAZ work is done in a private repository from here on. Nothing was changed on that reading. Still hers: creating the private repository and naming it; whether the plan's files already here (docs/dz-template-plan.md, docs/task-contract-dz-config.md, the SDAZ survey and its image, the aircraft and wind-limit notes, the three `scripts/dz*` files) are deleted here once the private repository holds them (recommended, one ordinary commit leaving a pointer, so there is one copy) or left frozen; and who seeds the private repository (a fresh session started on it, or a push of `main` from this one once she attaches it; she chose the fresh session the same day, "y"). The opening message for that session is drafted for her to edit and paste at `_scratch/private-repo-first-session.md` (an ignored folder; one note): the checks before a push, the seed from this repository's `main`, the first commits there (the licence notice, the four docs files newer on the working branch than on `main`, a top section in its CLAUDE.md and profile), then phase 1. It grants one push of the seed to that repository's `main`, which is hers to give by pasting it. Not checked: whether a cloud session starts on an empty repository; if not, the seed is pushed from this session on her yes. The working branch's docs commits since #343 are deliberately not yet on `main`, so that `main` gains no more of the planning text while she weighs taking it out of history. Three things the private copy needs, said to her the same day: updates flow one way, from here to it, since anything brought back here is published under MIT; Actions switched off in its settings before the first push and only the pull-request check turned back on, or the standing samplers, the forecast keeper and the deploy run a second time there on private minutes; and GitHub Pages from a private repository needs a paid plan (GitHub's docs, read 2026-12-01: "available in public repositories with GitHub Free ... and in public and private repositories with GitHub Pro" and above), so on a free plan an SDAZ site is served from somewhere else or waits until the repository is public. Her plan was not looked up. On 2026-12-01 she showed GitHub's form for the private repository, filled in and not yet submitted (private, empty: no README, ignore file or licence; its name is left out of this public file). Of the name, which she is still choosing ("it's more than just weather"): one constraint from this project's own rule, that a name not read as a verdict ("green light", "blue skies") or as a role the app disclaims ("spotter"). She agreed `dz-tools` for the template (2026-12-01, "agree") and asked about a second name for "the dev version". Settled the same day ("y, two repos"), and she created the private one: two repositories and not a rename, the private one for development under its own name and `dz-tools` created later as the public one from a snapshot she chooses, so that the development history and these notes are never published and the template's history starts clean. The session's repository listing did not show the new repository minutes after (2026-12-01), so the Claude GitHub App most likely has access to selected repositories only (an inference; a delay is the other reading): she adds it there before a session can start on it. Still hers before the first push: Actions switched off in its settings. She then pointed out (2026-12-01) that two repositories do not take what is already here out of this one's history, which is right: the agent's "without having to rewrite anything" covered only what is written from now on. If she wants the plan gone from here, the rewrite above is still needed. Proposed order, awaiting her go and her choice of scope: the private repository first takes the whole of this one as it stands, working branch included, as an archive; the rewrite is prepared locally and shown to her as a comparison before any force-push; `main` is force-pushed on her yes; the working branch is rebuilt from the new `main`, its planning records going to the private repository and not back onto `main`; the private repository's `main` is then the rewritten one plus the plan's files. Until the private repository can be reached from a session, these records have nowhere durable to go but this public branch. Later that day she had `amelia-m/dz-tools` attached to this session ("Clone the repository amelia-m/dz-tools into this session"): private and empty by GitHub's API, cloned empty, nothing pushed. It carries the template's name and not the development repository's, so which of the two it is was asked before anything goes into it: the archive of this repository's history belongs only in the one that stays private. The session's proxy refuses GitHub's Actions-settings path (403), so whether Actions is off in a repository cannot be read from a session; she confirms it. (For the development repository she did, 2026-12-01: "it's off".) Minutes later she had the development repository attached too (private and empty by the API, cloned empty), and confirmed which is which ("y"): the archive and the seed go to it, and `dz-tools` stays empty until she picks a snapshot to publish. **The files-only rewrite, tried in a scratch copy on 2026-12-01 and pushed nowhere** (`git filter-branch --index-filter` dropping the nine paths over `1d2eb27~1..main`, on a full clone of `main` at `98592fa`, 743 commits): 41 commit ids change and 702 do not; the old and new tips differ by the eight plan files `main` holds and nothing else; each changed commit differs from its original only in those paths, with author, dates and message the same; none is left empty; no commit on the new branch touches the paths. Its costs, measured: the 29 of those commits GitHub signed lose the signature, so their Verified badge. What it leaves on the new tip: this file's template section and SDAZ paragraph (8 lines naming the work), one line of the project profile, and five commit messages (#315, #319, #336, #339, #343: a clause of each subject and one paragraph of each body, read 2026-12-01, so rewording them is five messages by hand); docs/axis-conditions-tool.md names Skydive Arizona but is about this app. The earlier count of 42 was one off (a first-parent count; two commits in the range come in by merges and do not change). **The archive is in the development repository (2026-12-01, on her "y"):** this repository's `main` at `98592fa` (743 commits) and the working branch at `2630d0c` (953) as two `archive/` branches there, each read back from GitHub at those ids with the plan's files present; the repository is still private, and its default branch is the first archive branch until its own `main` exists. The working branch has moved since, so its archive is taken again, on her yes, before that branch is rebuilt. **Scope:** she leans to the files plus the five commit messages ("I think this") and asked for the case against scrubbing this file's old versions too. Measured the same day, and it reverses what the agent had said: the template text here is one headed section ("A template repository for any drop zone", 1,962 of the file's 27,147 words on `main`, so a summary of the plan and her decisions, not the short mentions it was called) present in 30 of the file's 31 versions in the range, with only one sentence outside it in 5 versions (the "At the DZ" entry's "settled for SDAZ") and a pointer to docs/axis-conditions-tool.md that is about this app. So the full scope is a cut by heading that a script can check version by version, plus that one sentence reworded, about an hour and not the few hours first said. Left even then: one clause naming the plan in a version before the range (reaching it would change more commit ids), and the pull requests' own pages. **Built in the scratch copy the same day, on her "go", with the sentence and the clause fixed at her asking ("fixable?"), and pushed nowhere:** from `main` at `98592fa` the rewritten tip is `b8420ba`; 43 of 743 commit ids change, from `ee10c85` (2026-11-22, where the clause entered); six commit messages reworded (#315, #319, #336, #339, #343 and `d0dcb29`); the section cut from every version of this file, four sentences here, one phrase of the project profile and one code comment in `src/config/dzLinks.ts` reworded (the last two were not on her list and are marked for her to strike). An independent check passes commit by commit and names the fault in two deliberately wrong variants; the four gates pass on the rewritten tip (1,588 tests); a search of the 43 commits and their messages finds none of the work's names. The filter, the check, the six messages and a before-and-after for her are in `_scratch/history-rewrite/` (an ignored folder; `REVIEW.md` is the one to read). She approved the reworded commit messages the same day ("y" to the five subjects and to each body losing only its paragraph on the plan or SDAZ). She then approved the result and both rewordings that were not on her list ("y" to each). Read the same day for the push: no ruleset on the repository and `main` unprotected (GitHub's API); the weekly data refresh is next due Monday 2026-12-07 and the parity summary last pushed at 03:40Z; a push to `main` starts the deploy and the live-site check, as any does. On her "y" the filter, check, messages and review file went to the development repository as a branch of their own (read back from GitHub, 2026-12-01); that commit carries no AI attribution, the rule for that repository being unasked. The workflows' state, read 07:39Z that day at her asking: neither that pushes to `main` is running; the parity summary follows the sky-parity run, scheduled 13:00Z daily and started 7.5 to 14 hours late on the last three days (so the "about 20 hours" the agent gave was a guess from one run, and the next could come from 13:00Z); the surface-wind sampler and the forecast keeper are running and push nothing to `main`. A push conditional on `main` not having moved covers a summary landing first. **`main` was force-pushed on her "go", 2026-12-01 about 07:40Z:** `98592fa` to `b8420ba`, conditional on `main` not having moved. Read back in a fresh clone from GitHub: 743 commits, the check passes against it, no commit in its history touches the plan's files, no message names the work, and no version of the open list holds the section. The deploy and the live-site check it starts both passed on `b8420ba` (their runs, read 07:52Z). What GitHub still serves, read the same minute: the old tip by its id, with the plan file in it, because this working branch still contains the old commits and so do the pull requests' refs. So the plan stays public until this branch is rebuilt from the new `main` (a force-push of the branch, hers to approve) and, for the pull requests' refs, until GitHub's support purges them. For the rebuilt branch to carry, as an ordinary docs commit: the records on this branch that are not about the template work (the deployed check of the 90-day limit, the setup script's fault) and a short neutral note that `main`'s last 43 commits were rewritten that day, whose wording is hers to approve. Said to her of it: the hash stays SHA-1, since a SHA-256 repository cannot take this one's history; empty is right, since an import would bring the workflows in with Actions on; and the first commit there has to deal with the licence file, because this repository's MIT text at the root of the copy would read as covering the new work too (keep it as the notice for what came from here, and say beside it that the rest is not yet licensed).

**How hard the rewrite would be, asked 2026-12-01; nothing done.** Three parts. (1) The nine whole files (the plan, the contract, the three SDAZ and aircraft notes, the image, the three `scripts/dz*` files; ten commits touch them in the local clone): one filter over the last 42 commits from a full clone, every earlier commit keeping its id; under an hour with a check that the old and new tips differ by those files alone. (2) Lines in files that stay: this file (14 commits change a line naming the work, the licence discussion among them), the project profile (1), six commit messages, one code comment in `src/config/dzLinks.ts`; a per-commit script, a few hours, and the part most likely to go wrong. (3) GitHub's side, hers: `main` is unprotected (its API, 2026-12-01), so a force-push would be accepted; the two pushing workflows paused for it; the working branch rebuilt from the new `main`; `claude/dazzling-pasteur-s5mws6` diverged before the plan (123 behind `1d2eb27`) and `forecast-archive` shares no history, so neither holds it. What a rewrite leaves: the 29 pull requests from #315 keep their own refs to the old commits and their Files-changed pages (titles naming the work include #315, #339 and #343), which only GitHub's support can purge, and any copy cloned between 2026-11-23 and the rewrite.

**The cloud environment's setup script fails, found 2026-12-01.** The harness reported exit 1 when this session's container was built. The cause, read in the script: its line 362 makes the rules folder with a backslash in the path (`.claude\rules`), which on Linux is one oddly named folder, so line 363, which writes the Clanker Constitution into `.claude/rules/`, has nowhere to write, and under `set -e` nothing after it runs: neither copy of the constitution and no version stamp are written (the rules file itself, written first, is). The script is generated by agent-config's cloud-setup-script.ps1 and says not to edit it in place, and it is too long for the environment tool to send (480 lines against its 100), so the fix is hers, in the generator: a forward slash on that line, then a redeploy. This session read the constitution's text from the script instead. She said "fixed" the same day; the stored script, read again then, has the forward slash on line 362 and still names the generator's commit `5bc916f` in its header, so whether the generator carries the fix was not seen (it is in agent-config), nor whether her other environments hold the same script. It runs when a container is next built, not in a running session. Then: the repository would likely be `sdaz-weather`, hers to create; and "ideally, we should build a generic template and then people would be able to fork & customize", with the template helping a DZ "identify as many available sources of free data as possible". She asked for the arguments for the template first with SDAZ as its trial run against a copy customised for SDAZ that then informs the template (answered in chat). Settled 2026-11-30 ("y"): the first route, cut down: move behind a config here only what SDAZ needs to differ (the points, stations, exit altitudes, aircraft speed, wind limits and DZ facts), SDAZ's config written first so it drives the list; the setup command, the template's README and most of the plan's twenty decisions wait until SDAZ runs; `sdaz-weather` is made from the result. The task contract for that carve-out is written, its questions answered by her, docs/task-contract-dz-config.md (asked for 2026-11-30; five questions at its foot: the config's form, where SDAZ's config lives for now, LSPC's research pages, SDAZ's exit altitudes, who does the work); nothing in it has started. Settled since, each in the draft: where SDAZ's config lives, who does the work (one fresh session per phase, agents for the walk, the reviews and the self-contained pieces), and a comparison toolbox for other DZs as a later phase of its own, the two archive-based comparisons first. The config is JSON, with `source`, `date` and `note` fields in place of comments (her "y" to JSON and "fine" to the rules for `note`). Phase 1 starts when she opens a fresh session on the contract. SDAZ's exit altitudes stay blank until she gives them. A research agent was dispatched the same day, at her word, on the common jump aircraft (C-182, Twin Otter, Skyvan, DC-3, Huey at the least) and their jump-run figures; it returned the same day and its file is docs/skydiving-aircraft-research-2026-11-30.md (13 types; read by the dispatching session, two quotes checked at their sources, no other file touched). What it found: no published sport jump-run airspeed for any named type. The four figures it could tie to a page are the FAA's "For Cessna, it is generally between 80 and 90 mph" (69.5 to 78.2 kt, not said to be indicated; this app's 75 kt for the 182 sits inside it) and three US Army static-line drop speeds (C-47 105 to 125 kt, UH-1H 50 to 70 kt indicated, CASA 212 90 to 110 kt). Nothing for the Twin Otter or the Skyvan. The session's network kept it to uspa.org, faasafety.gov, faa.gov, archive.org, axis.tools and noaa.gov, so SDAZ's own pages, Wikipedia, Skydive Mag and every manufacturer were unread. So under this app's rule a config's jump-run speed for those types has to be the DZ's own dated fact, as LSPC's is.

Its deferrals, each open: (1) read SDAZ's own aircraft pages and quote them (needs `www.skydiveaz.com` allowed, or her reading); (2) ask SDAZ or its pilots for the Twin Otter's and the Skyvan's jump-run indicated airspeed, dated and attributed; (3) ask USPA Government Relations for its Flight Operations Handbook template, said to have "sections on several popular skydiving aircraft", and its Skydiving Aircraft Operations Manual, which USPA's page names without a link; (4) read Skydive Mag's fleet-count article and USPA's DZ directory in a browser to settle which types are most common by count; (5) read the FAA type certificate data sheets for the identity facts it holds only from memory; (6) read a flight manual supplement or jump-door STC for the Twin Otter, Caravan and King Air for door-open speed limits (its search of the DHC-6 training manual for door-removed operations was not finished: unchecked, not absent); (7) types with nothing read: Beech 99, L-410, Kodiak, Do 28 G92, BT-67, re-engined Otters and Skyvans, Grand Caravan against Caravan, civil Bell 204/205 and UH-1 models other than the H; (8) climb times and exit altitude by type, not found; (9) whether USPA's B-license rule for balloon jumps is in the SIM; (10) hosts for a second pass: skydiveaz.com, skydivemag.com, dropzone.com, wikipedia.org, ntsb.gov, easa.europa.eu, nifc.gov, aopa.org, diverdriver.com and the manufacturers'. One assumption of its for her eye: when the proxy refused archive.org's download mirror it read the same scans on archive.org's own text pages, an allowed host.

**SDAZ publishes no wind limit of its own (2026-12-01Z; an agent's lookup at her word, docs/sdaz-wind-limits-research-2026-11-30.md, its two main sources read again by the dispatching session).** On 55 pages of its site, eight policy PDFs among them, no wind limit, wind hold or wind figure for students, tandems, licensed jumpers, events or aircraft; its licensed-jumper page says "We adhere to all Federal Aviation Regulations and all USPA Basic Safety Requirements". So a first SDAZ config has no posted tiers and its student profile is the BSR's alone, which is what she expected. What it does publish are landing rules by jump number and wind direction (survey doc). The agent's deferrals, each open: (1) AXIS Flight School's own site (`www.axisflightschool.com`, its B-license and course pages, and `knowledge.axis.tools`) is outside the sandbox's network, so whether AXIS states a student or course wind limit is unread; (2) USPA's drop zone listing entry for Skydive Arizona was not read (filled by script); (3) not read on skydiveaz.com: thirteen sitemap pages that looked unrelated, most individual event pages, the booking site, the online waiver, and blog posts its site search did not return for "wind", "winds" or "weather"; (4) whether a student or tandem wind limit is posted on site (a conditions board, a safety kiosk) or a USPA waiver is held can only be answered by the drop zone; (5) the tables axis.tools/tool_Cond.php fills by script were not seen, so whether that page marks a wind value against a limit is unchecked. Its assumption for her eye: most pages were searched for wind words, not read whole, so a limit worded without them would be missed.

**Done 2026-12-01Z (her "y" to citing it): the Drift card cites USPA's Category F table of separation times beside SIM 4-7 C.** The table, <https://www.uspa.org/skydiveschool/f> under "Exit Separation", gives seconds for 1,000 ft and 1,500 ft at ground speeds from 115 down to 50 kt; the card rounds up and reads the same in 22 of the 28 cells and a second longer in six, which its note now says. A copy of the table is in the config (`USPA_SEPARATION_SECONDS`), a new citation and reading-log entry carry the page, `#citations` A7 quotes it, and the daily SIM check compares the page's rows with the copy (passed against the live page that day). Seven tests added or changed, nine breaks each caught, the live check among them; in Chromium at 1280, 390 and 320 px the note and both links fit. The card keeps its rounding up and prints no figure from the table: both mine, for her to overrule. Merged as #339; the deploy passed (run 46549726748), and the deployed site, loaded from the sandbox at 390 px at 01:04Z on 2026-12-01: the note with "a second longer than USPA's own table of them (Category F, in 5 kt steps)", the link to USPA's page, `#citations` with the quote and the reading, no sideways scroll, no page errors. The live-site check for that deploy passed later (run 46550017139).

The maintainer asked for a plan to make a repository, based on this one, that any DZ can use as a template for its own weather page. The plan is docs/dz-template-plan.md: what is generic and what is LSPC's (399 site-specific lines in 108 files, most in comments and tests; the behaviour sits in `site.ts`, the waiver tiers and two `dzFact` entries, the canopy list, the gust and cloud notes, the relay's station file, the page counter and the live scripts), a setup command that finds a DZ's stations from its coordinates (the NWS points endpoint, its gridpoint stations list, IEM's network files, the TAF locations list and the radar stations list, each read 2026-11-23), seven phases, and decisions for the maintainer (eleven then, sixteen since 2026-11-24). Two fresh agents reviewed it on 2026-11-23, the second after the first's edits were in; their checked findings are in the plan with their dates, and the claims that mattered most (the FD feed above, the stations list and its empty next page, the relay's three importers) were checked again here. The second also settled three things the first could not: IEM's id for a four-character ident is the ident without its K, the NBM bulletin lists AWOS stations, and IEM's currents API takes a WFO or state. Nothing built; waiting on the decisions.

A third agent reviewed it on 2026-11-24 for whether another DZ could actually stand one up, walking two stand-in points (an on-field AWOS at sea level, one at about 5,050 ft) through the plan with eight GETs. Its findings are folded into the plan that day; what changed: an unconfigured state and a setup that runs from the GitHub web interface; a new section, "What a blank config shows" (eight per-DZ facts, each with what a sparse config must print so the page is not untrue or an all-clear); exit altitudes as one config figure (Drift stops at 13,000 ft and the table folds at "LSPC's usual max" today); a wider tier schema (an empty tier list throws, `App.tsx`); a null relay drops the NBM rows for every DZ, not only a military TAF; a 24-hour liveness window in place of 90 minutes (two part-time Florida stations dropped at 05:39Z); the TAF check against aviationweather.gov from Node in place of a name list (it missed Buckley Space Force Base and Butts Army Airfield); phase 7's "merge is clean" replaced by three routes, since a template copy has unrelated history; and five new decisions (12 to 16: how instances are made and updated, commercial DZs under Open-Meteo's terms, whether the winds request names a model, the official or unofficial wording, tandems). Checked again here: every code line it cited that the plan now leans on (`WAIVER_TIERS[0]`, the Drift options, the C-182 subtitle, the crash screen's Offutt link, the relay header, the typed "last 30 min" and dates), its station findings against the JSON it saved, the sky-parity tally (12 of 45), and three GitHub behaviours it had from memory, read at docs.github.com and in `configure-pages`'s `action.yml` on 2026-11-24: scheduled workflows stop after 60 days without activity in a public repository; a template copy starts with one commit and unrelated history; `enablement` "requires a token other than `GITHUB_TOKEN`". Still unchecked, each named in the plan: whether a template's first commit starts the push workflow, a first deploy on a fresh account, NOAA's bucket answering a browser Range request, Open-Meteo's levels at a high field and under the RRFS, whether a published tandem wind limit exists, and whether a paid Open-Meteo key can sit in a static page. The review's fetches are in the session scratchpad only (not kept).


**Brought up to date 2026-11-30 at her word ("update the 'build this for another dz' plan"; an agent's proposal, checked and adopted):** the plan now covers what the app gained after 2026-11-24 (exit separation and the jump-run image with its two points, report ages and the station's cadence, the Canopy tab, `#about`, the folds, the section bar, the RRFS comparisons, the field's FAA identifier against the listings' EPG), with eight new rows in "What a blank config shows", a setup step for the typed points and identifier, five new risks and decisions 17 to 20 (twenty in all; the repository records an answer to decision 5 alone). Its count is now 423 site-specific lines in 114 files at `758d355`, by a command written in the plan (the 2026-11-23 figure reproduces as 399 lines in 113 files, not 108); test files naming the station or club, 53 of 102. Still to do, said in the plan: a per-DZ reading of the trial layout's code and of the `#share` page once it exists, and a walk of the eight new blank-config rows through a stand-in DZ. The plan grew from 5,577 to 8,839 words; cutting it back is hers to ask for.

## Card wording: less wordy notes and explanations (2026-11-21)

At the maintainer's word, a review of every user-facing string
(docs/card-wording-review-2026-11-21.md: a table of note height against
data height per card at 390 px, then current and proposed wording for
every note over about 40 words, with word counts and the tests that pin
each string). On the Student Jumpers page the notes are 1,669 words,
proposed 1,308; the Ceiling & sky key is 606 px of prose under 1,101 px
of tables, Surface wind's notes 346 px over 209 px of data. Nothing in
the app changed. Hers to pick from; the doc's recommended order is the
forecast wind flag (which repeats the observed flag's guidance beneath
it, 161 to 76 words), the Ceiling & sky key as a list keyed by the row
labels, the Winds aloft "About these numbers", the non-VFR note's 91.155
rows into a `<details>`, then Density altitude. Flagged for her as the
app's own judgements: the outlook's "confidence drops fast past a few
days", the drift card's "deploy above your minimum, not at it" and
"rougher half of the estimate", Winds aloft's "treat them as guidance",
and "IFR: reduced ceiling/visibility". Flagged as stale: the `#citations`
intro's CFR reading date (2026-09-23; the log says 2026-11-03 and names
91.155), a "used to" history sentence on the outlook's fallback note, and
the disclaimer's "read on 2026-09-22 and 2026-09-23" (pinned by
tests/disclaimer.test.ts; "first read" proposed).

**Built 2026-11-22 at her word:** the Winds aloft card's four folded paragraphs are a page of their own, `#winds-method` ("How the winds aloft table is built", `src/components/WindsMethodPage.tsx`, linked from the card and the footer, on the live-site check's page list), and the card keeps one line per fact (W1 to W4; the ground figure for the hour stays on the card, since it changes); the Forecast wind flag carries the limit's own sentence and a pointer to the Surface wind card instead of repeating the observed flag (F2, 161 to about 70 words, the waiver citation gone with the waiver sentence); the Ceiling & sky non-VFR note folds 91.155's rows under a summary and drops "reduced ceiling/visibility" (C4). Fixture build: every page at every width passed `scripts/liveSite.ts` from the sandbox. Waiting on her: P3 (Density altitude's second note under "How the figures are worked") and the rest of the doc's proposals.

**Built 2026-11-25 at her word ("Work on shortening the notes on the remaining cards"):** the review's proposals for the cards not yet cut, applied in its words or close to them: S1 and S3 (Surface wind's round-reserve and Licensed notes), F1, F3 and F4 (the wind, visibility and flight-category flags' guidance), A (the empty advisory list), H1, D1 to D3 (Drift), O1 and O2 (the outlook), R, WL, P1, P4 and SET. Two sentences flagged there as the app's own judgements are gone, not shortened, each with a test that fails if it returns: the Drift card's "These are floors: deploy above your minimum, not at it" (the BSR says minimum; the instruction was the app's; `tests/spot.test.ts`) and the outlook's "Confidence drops fast past a few days ... check current conditions before jumping" (an unsourced claim about forecast skill; the banner already sends the reader to current sources; `tests/dailyDirection.test.ts`). The Radar and TAF notes no longer repeat the station's distance, which each card's subtitle prints. Two standing notes lost an em dash for a colon (Winds aloft, Density altitude), in the claim text on `#citations` too. Words of notes in view at 390 px in the fixture build (clock 2026-11-21 14:00 CST), main at f167760 (c772cc6 before the rewrite of 2026-12-01) against this change: Student Jumpers 1,318 to 1,203, Licensed Jumpers 1,131 to 1,019, Pilots 860 to 837, Canopy 213 to 208; Drift 338 to 291, the outlook 80 to 49, Licensed Surface wind 168 to 148. Every page passed `scripts/liveSite.ts` at every width on that build. Not applied: W6 (the collapsed-view line), O3 (the day detail's key, already folded), P2 (Nearby METARs, five words), DIS (the banner), CIT1 to CIT3, Data health. Hers to say: whether either dropped sentence comes back.

## Code review and docs audit of the whole project (2026-11-20)

Four agents at the maintainer's word, each in its own worktree with a
scope no other could edit, each fixing only verified, small, local bugs
with a test proved by breaking, and writing the rest down. Their
write-ups, each with what was looked at, each finding with file:line,
what changed and what was left:

- docs/code-review-2026-11-20-domain.md (src/domain and its tests): four
  fixed, among them usairnet's METAR dated a month ahead in the first
  minutes of a month (`metarObservedMs` used a TAF's day rule) and a
  blank NBM sky field read as 0% cover; six left.
- docs/code-review-2026-11-20-ui-api.md (components, hooks, api, config,
  styles): eight fixed, among them the 10-day outlook's "Today" taken by
  position, which after local midnight on the gridpoint fallback labelled
  yesterday "Today", and the daily fixture anchored at 12:00 UTC;
  duplicate React keys on the Ceiling & sky card's two NBM sources (one
  URL); a TAF error printing its whole URL; dead CSS and dead
  `ceilingCoverage`; seven stale comments; seven left.
- docs/code-review-2026-11-20-ops.md (scripts, workflows, relay): one
  fixed by the agent (the sky-parity issue step commented on any open
  issue when the label was refused) and three by the session the same
  day (parity-summary's checkout takes the whole history for its rebase,
  its artifact listing no longer swallows a failure, live-site's issue
  step guards its label); five left.
- docs/docs-audit-2026-11-20.md: 17 corrections in 11 documents, the
  undated present tense brought to the code as it is, dated readings left
  alone; one finding (the dead export above, since removed).

The four together, on one branch: the four gates green (95 files, 1,428
tests), `scripts/liveSite.ts` run from the sandbox against the combined
fixture build, both legs, every page passed at every width; CI green on
PR #307.

Left for the maintainer, the heaviest first (the docs have the rest):

- **parity-summary.yml downloads every unexpired surface-wind artifact
  daily**: about 1,100 zips in 14 minutes on 2026-11-18 and 1,165 the
  next day, heading for about 2,500 around 2026-12-10 (one artifact per
  sample since 11-10, 30-day retention), against GitHub's documented
  1,000 requests an hour for the workflow token (read 2026-11-20; the
  11-19 run made about 1,300 in 16 minutes without a 403, so whether zip
  downloads count is unclear). A `created_at` window of about seven days
  in the listing would hold it; a policy call beside the 2026-10-30 word
  not to time-box the sample.
- **`fmtLimitSpeed` prints a whole-knot limit without the decimal**
  CLAUDE.md says limits render with ("12 kt" beside "16.5 kt"); a wording
  call, and tests/advisories.test.ts pins "use 12 kt".
- **`comingHours` "next 12 hours" takes 13 points** (the hour under way
  and twelve more); the test pins it; a wording call.
- **`useWeatherData`: an older refresh's late timeout can mark a newer
  report stale** for up to two minutes (the observation's success does
  not record its refresh sequence); and `withStaleness`'s memo omits
  `now`, so the 30-minute age rule is latent. Both in the UI review doc
  with the shape of a fix.
- **`spot.ts` `integrate`** takes the mean of a layer's two bounding
  winds over a partly crossed layer, not the mean over the crossed part:
  inside the estimate's stated tolerance, and a change would move a
  figure readers compare with Schulze's.
- **Artifact names `parity-<run id>`** carry no run attempt (the
  surfacewind names do); upload-artifact v4 may reject a duplicate on a
  re-run; unverified from here, no re-run in the last 100 runs.
- The advisory list's empty state with no observation loaded, the gust
  readout's colour being the Watch badge's, `SourceLink`'s ⓘ label on a
  role-less span, the keeper's three retries of a 429 (runners only), the
  refresh's single push after its rebase, the sampler loop's 120 s grace:
  each a note in its doc.

## Issue #283: uspa.org behind a Cloudflare challenge for a day, as on 10-09

The sky-parity run of 2026-11-09 (22:45Z, run 42714634052) failed every
SIM-text test, 31, and opened #283: uspa.org answered each request `403`
with `cf-mitigated: challenge` ("Just a moment..."), from a runner in ORD
and, read from the sandbox at 01:08Z on the 10th, from IAD too. Every
other check passed; the run of 11-08 had passed, so the challenge began
between 18:07Z on the 8th and 22:45Z on the 9th. The same thing happened
on 2026-10-09 (#135). **Over, 2026-11-10:** at 14:40Z uspa.org answered
200 again and a dispatched run (42836524194) passed every test, the 32
SIM-text ones included. A one-day refusal; nothing changed in the code,
and nothing should: it is uspa.org's choice who reads its pages by
script, the check sends an honest User-Agent, and working around a bot
check is not something this project does. What the check loses while a
challenge stands is its daily fingerprint; the citations are unaffected.
#283 is the maintainer's to close. If a third day comes, the question is
whether a daily issue for a standing challenge is wanted or the check
should log the refusal as a note and fail only on a changed part; that
changes what the check promises (CLAUDE.md, "Citations"), so it is hers.

## The surface-wind sampler lost its runner once (2026-11-07)

The job of 2026-11-07 16:37Z (run 42392240606) failed in its fourth hour
("The hosted runner lost communication with the server"); the first three
hours' artifacts were uploaded, hours 4 and 5 were not run, and the
five-hourly schedule started the next job at 23:57Z.
About four hours of samples (19:38 to 23:57Z) are missing from
`surfacewind-2026-11`; nothing in the script failed. The first such loss in about 1,000 hours; noted so a
gap in the archive that day is not read as a fault of the sources.

**Done 2026-11-10, at the maintainer's word:** the job samples in
eighteen slices of one cadence, seventeen minutes, with an upload after
each, so a lost runner costs at most the sample in hand; and each run
queues its successor before it starts, as the forecast keeper does, so
the chain does not wait on the schedule. The loop's grid logic takes only
the latest tick within its grace when a slice starts a little late (the
old arithmetic took every tick in the window, which a 30-second cadence
under test showed and the 17-minute cadence never could). The archiver
reads any `surfacewind-*` artifact and paginates, so eighteen a run
changes nothing there; about 110 artifacts a day, kept thirty days. The
first run of the new workflow (42736056524, 2026-11-10) queued its
successor and uploaded one artifact per slice seventeen minutes apart;
the 00:41Z scheduled start that night never appeared, GitHub's throttling
of a cron line, which is what the queued successor is for.

## Done: how often each check cried wolf (2026-11-07)

Tallied at the maintainer's word in docs/live-checks-tally.md:
sky-parity failed 12 of 45 scheduled runs, four on the app's TAF decoder
(never shown to a reader), three on the check's own strictness, five on
one bad answer from another host, all but the 403 covered by the retry
rules since 2026-10-31 and 11-01; the live-site check failed 8 of 148,
one the site's (#249), six the runner image (#237), one unexplained
(#208). Nothing in either check's rules needs loosening. Take it again
after a month of the retry rules.

## Settled: the flight categories against 105.17 and BSR 2-1 I; 91.155 cited (2026-11-03)

The maintainer asked whether AIM 7-1-7's LIFR (ceiling under 500 ft
and/or visibility under 1 SM) and IFR (500 to under 1,000 ft and/or 1 to
under 3 SM) are incompatible with 105.17's minimum visibility by the
figures alone, nothing judged; and asked for 91.155 to be cited and
linked, since the flag's guidance named the pilot's VFR minimums with no
source.

Read on 2026-11-03 through the eCFR API (Title 14 current as of
2026-10-30): 105.17, 105.19 and 91.155 in full, each matching its claim;
the versions endpoint lists no change to 105.17 or 91.155 since its
earliest point, so the text is the one read on 2026-09-23 (law.cornell.edu,
the link the maintainer gave, is not allowlisted). SIM 2-1 the same day:
2-1 B says no skydive may violate FAA regulations, and 2-1 I's minimum
opening altitudes are as cited (tandem 5,000 ft AGL, students and A
3,000, B 2,500, C and D 2,500, waiverable to no lower than 2,000).

What the figures say:

- **By visibility: yes.** Every row of 105.17's table asks at least 3 SM
  (3, 3 and 5 SM) and the table has no airspace column, so Class G's
  1 SM in 91.155 does not loosen it; IFR's and LIFR's visibility bands end
  below 3 SM. The Visibility flag already prints that ("under both rows").
- **By ceiling alone** (visibility 3 SM or more): the visibility rows are
  met, so it is 105.17 (a), no parachute operation into or through a
  cloud, and (b), 500 ft below any cloud in the rows below 10,000 ft MSL,
  set against BSR 2-1 I: the lowest opening altitude anyone may use is
  2,000 ft AGL, so under a ceiling below 1,000 ft AGL every canopy opens
  above the layer and comes down through it or its gaps. An overcast has
  no gaps; a broken layer (5/8 to 7/8) has them, 105.17's 2,000 ft
  horizontal distance holds in them, and the METAR does not say where
  they are, so for a broken ceiling the figures say "through or within
  2,000 ft of cloud", not "through cloud".
- **MVFR** (ceiling 1,000 to 3,000 ft and/or visibility 3 to 5 SM) the
  figures do not settle: 3 SM meets the two lower rows and a 3,000 ft
  ceiling is above every opening altitude; what the reader compares it to
  is the exit.

The app still gives no verdict. At the maintainer's word later that day
the flag prints the comparison under IFR or LIFR
(`flightCategoryComparisonText`, `src/config/thresholds.ts`; built in
`src/domain/advisories.ts` from the half of the report that put the
category in those bands): the visibility against 3 SM, the lowest row of
105.17's table, which has no airspace column; and the ceiling against
2,000 ft AGL, the lowest minimum opening altitude in BSR 2-1 I, with
105.17's cloud rules and the gaps sentence when the layer is broken. Each
section named is linked (the advisory's `citations`, one ordered list).
2-1 I is not among A9's sources on `#citations`, since the daily SIM
check would then test A9's AIM quotation against 2-1 I's text; A9 says
the figure is A2's and asks whether the reading is right. MVFR gets no
comparison. The flag's level (MVFR a watch, IFR and LIFR a caution) is
still the app's and the maintainer's call. Two cleanups the same day, for
no change on screen: 2-1 I's altitudes are one table
(`OPENING_ALTITUDES_FT_AGL`, the C/D waiver floor beside it, the lowest
figure derived), from which the citation's label, A2's claim, the drift
card's note and defaults and the comparison's 2,000 ft are built; and the
advisory's three citation fields (`citation`, `secondaryCitation`,
`furtherCitations`) are one ordered list, `citations`, the
trigger's source first, held by a test to one link per authority.

Done the same day: `CITATIONS.far91155` (14 CFR 91.155, Basic VFR
weather minimums), its reading-log entry, the flag's guidance naming it
as its second link, the Ceiling & sky card's note giving every row of its
table (`FAR_91155_ROWS`: Class E and G, day and night, both altitude
bands, since the app reads neither the airspace nor the band) under
105.17's, and A9 citing and quoting it. The change's review found the
card saying "the same distances" after 105.17's higher row, printing only
the day rows and the lower Class E band, A9 stating 105.17 (b) as 500 ft
without its band, and the app's comparison filed among the source's
words; all fixed the same day. Which airspace is over the DZ the app does
not read; the sectional on the Pilots tab shows it, and A9 asks the pilot
which rows apply and whether any surface area of controlled airspace
(91.155 (c) and (d)) reaches the DZ.

## Review of the whole project (2026-11-03)

At the maintainer's ask, a review agent read the whole project for
correctness bugs with the no-verdict rule in its brief (`npm test` green
at 1,320). Nine findings, fixed the same day with a test each proved by
breaking the fix:

- **The source log dropped every NBM entry on reload:** `src/api/sourceLog.ts`
  kept its own list of sources, which lacked `nbm`. The list is now
  `SOURCE_KEYS` in `src/domain/types.ts`, from which `SourceKey` derives.
- **With the relay off, the Refresh button stayed disabled for the life
  of the page** (unreachable on the deployed site): the refresh marked
  every source pending and nothing fetched the NBM. It now marks only the
  sources it fetches (`sourcesFetched`); Data health lists the same.
- **A HEAD that threw aborted the relay's NBM lookup** instead of moving
  to the older file as a refused HEAD did (`relay/src/nbm.ts`). Caught
  now; `tests/nbmRelay.test.ts` throws one.
- **Two overlapping refreshes let an older answer overwrite a newer one:**
  each refresh is numbered and a source's answer applies only if no newer
  refresh's has (`src/domain/latest.ts`), for the winds, outlook, TAF and
  NBM.
- **The stored wind unit was used unvalidated** (`lspc:windUnit` set by
  hand printed "12 foo"): `toSpeedUnit` validates it.
- **The NWS path rounded visibility to a tenth** (1/4 SM read 0.3) where
  IEM kept 0.25; now to the sixteenth of a mile, which also turns NWS's
  16,090 m for 10 SM into 10.
- **The NWS path passed the decode's 0° for calm** while the type said
  calm has no direction; nulled now.
- **The hourly chart's `maxKt`/`gridKt` were in the display unit:**
  renamed; the arithmetic was right.

A second review of the fixes found seven more, fixed the same day: the
refresh guard covered only successes, so an older refresh's late failure
still marked a source stale and a late "no current TAF" blanked a newer
TAF (now a source applies only its newest refresh's result, success or
failure, and a superseded catch returns at once); the visibility fix had
stopped in the domain while the METAR card, the flag and the
nearby-stations table still rounded to a tenth (every print now goes
through `fmtVisibilitySm`, which writes the METAR's fractions); the
relay's catch swallowed a bucket that timed out on every HEAD into "has
no NBH file" (now "unreachable"); a stale `comparableDirection` comment;
and the surface-wind sample's record version is 2 (a calm NWS report now
carries no direction), with the `#wind-errors` direction error skipping a
calm report on either version. One Refresh-button test was dropped as
unable to fail against the old code. The relay change was deployed by
Workers Builds on merge (2026-11-03 01:29Z), which builds `relay/` from
`main`; this entry said it waited on the maintainer until 2026-11-04.

**The modules the first pass had not read**, reviewed the same day at the
maintainer's ask (the parity and wind-error summaries, the kept-forecast,
NDFD gust, chances, cloud-cover, usairnet, SIM-text and citation-answer
modules, the three report pages, the comparison and live scripts): eight
findings, fixed with a test each where the code is pure:

- `vsMetarOf` counted a direction error for a calm NWS report on a
  version-1 record, where the page already skipped it; it skips it now.
- `#wind-errors` said the sample was every five minutes; seventeen since
  2026-10-30.
- The hour's rain amount came from the first hourly report, so a
  corrected report after one reading `P////` left it unknown; null only
  when no report gave a figure.
- Spreads over standing archives (`Math.min(...leads)` and the like) that
  V8 refuses past about a hundred thousand values: a loop (`extent`) at
  every site in `src/domain` whose list grows with an archive.
- The Open-Meteo wind fetch passed the weekly refresh's "nothing newer"
  gate on either run alone; the gate is now per run.
- The Schulze comparison would have failed the daily run on a 200 whose
  body was not the forecast, thrown outside its try; caught now, counted
  under `unreadable`.
- Two more, changed 2026-11-07 at the maintainer's word: `arrivalLags`
  timed only the newest report a source gained between samples, and now
  times every one (docs/source-parity.md: four more reports timed, no
  median moved, usairnet's longest lag 28 to 48 minutes); and
  `scripts/cloudCoverFetch.py` wrote its records only after every
  download, so a failed one lost the rest of the part; it now writes
  each fetch as it comes back, and the by-hand workflow uploads the file
  on failure too (the weekly refresh still commits only after a clean
  exit). Checked 2026-11-07 with a one-day METAR fetch and an Open-Meteo
  site at an impossible latitude: the METAR records were kept, the run
  failed on the 400 and said so.
- **For the maintainer's judgement, not changed:** the flight-category
  flag's level is the app's (MVFR a watch, IFR/LIFR a caution,
  `src/domain/advisories.ts`), and so is the overcast flag's watch; AIM
  7-1-7 defines the categories, not a severity. Whether a level with no
  published source sits with the no-verdict rule, or the two flags should
  carry one neutral level, is the maintainer's call; put to the S&TA on
  2026-11-05 as B2 on `#citations` (item 3 at the top), unchanged until
  answered.

Reviewed and found sound: the advisories and thresholds, the METAR, TAF,
FD and Open-Meteo normalisers, the winds-aloft interpolation and the "As
Schulze" view, the sun, density-altitude and flight-category arithmetic,
the page count and usage counters, the live-site and live-issue rules,
`fetchJson`, the gridpoint dedupe, the TAF chain, the relay's origin rule
and range cut, the polling hooks' pause and resume, the cards' wording,
every workflow's shell, and the tests for self-asserting assertions.

## Watch: a change document for the 2026 SIM

USPA revises the online SIM within an edition through change documents,
listed on https://www.uspa.org/sim under "Available Change Documents". The
list loads by script, so a fetch cannot read it. In the maintainer's
browser on 2026-10-10 it held only an Archive folder (2021-2022 SIM Rev1
to Rev4, 2023-2024 SIM Rev1 to Rev3), none for the 2026 SIM. When one
appears, read it, read again any part it changes that this app cites or
quotes, and record it in `src/config/readingLog.ts`. The daily
fingerprint check catches a changed cited part either way; a change
document is what would name the revision.

## Done: the waiver sign's photo, first under the tier selector

Moved 2026-11-30 to the Surface wind card and `#citations` (the section "the sign photo's link moved off the header").

Asked 2026-10-08, added 2026-10-09: under the LSPC waiver tier buttons
(`ProfileSelector`), "Photo of the posted sign (undated)" opens
`public/lspc-waiver-sign.jpg`, served with the site. It is a crop of
`docs/lspc-waivered-wind-limits.jpg` (the photo as taken, kept as the
record) to the framed sign, 1,400 px wide and about 210 KB against 3 MB;
a test checks the file is there.

## Open-Meteo's cloud cover: shown, and now compared

Added 2026-10-08 at the maintainer's request: the Ceiling & sky card
shows Open-Meteo's total cloud cover beside the NWS sky cover, with the
low/mid/high bands in the tooltip. It rides on the winds request
(`OPEN_METEO_CLOUD_VARIABLES`), is left out when Open-Meteo does not
answer, and is never shown as a ceiling: Open-Meteo serves cloud as a
share of the sky (total, and bands to 3 km, 3 to 8 km and above 8 km;
open-meteo.com/en/docs, read 2026-10-08), with no base height. It is one
colour whatever the amount; since 2026-10-09 the NWS bars are too (the
few/scattered/broken/overcast colours had no key and read as a verdict).

What the dashboard reads the sky from: now, the KPMV METAR (IEM first,
api.weather.gov second, sky groups parsed from the text:
`normalizeIemCurrent`, `normalizeNwsObservation`); forecast hours,
the NWS gridpoint's `skyCover` and derived ceiling with Open-Meteo's
cover beside it; the 10-day outlook, Open-Meteo's daily weather code, or
on the fallback the day's mean NWS cover.

Compared 2026-10-10 over six months (2026-04-01 to 10-09, 4,482 hours):
the NWS forecast from NOAA's NDFD archive and Open-Meteo's from its
Historical Forecast and Previous Runs APIs, each against KPMV's report
([cloud-cover-sources.md](cloud-cover-sources.md)). The two read
differently rather than one tracking the other: the NWS figure is graded,
seldom 0 or 100, its median rising with the reported cover (23% on CLR
hours, 83% on OVC); Open-Meteo's is near yes-or-no; at the same hour they
differed by a median 19 points; each was at or above 5/8 on about three
quarters of the hours KPMV reported a ceiling and about a fifth of the
hours it reported none (some of that fifth may be cloud above the
ceilometer's 12,000 ft). Decided 2026-10-10 by the maintainer: the card
keeps both, with a note on how each compared (`CeilingSkyPanel`, figures
in `src/config/cloudComparison.ts`). The per-pressure-level cover (`cloud_cover_850hPa` and so on) is not
used: every level read 0% the day it was looked at.

Found on the way, not explained: **KPMV never reports FEW.** None of its
71,889 reports from 2024-01-01 to 2026-10-10 had a FEW layer, against
2,896 at KLNK and 7,214 at KOFF, so a KPMV SCT may cover amounts under
3/8, which the card, showing the layers as written, does not say. Looked
into 2026-10-10 (cloud-cover-sources.md, "Stations that never report
FEW"): 19 of 46 Nebraska stations reported no FEW in September 2026, all
AWOS sharing one report shape, while every ASOS reported FEW; the FAA's
AWOS standard requires FMH-1 coding, which has FEW, and publishes no
algorithms; the likely cause is one family's software, unconfirmed, and
the state aeronautics division or the manufacturer could settle it. Dated
the same day ([cloud-cover-stations.md](cloud-cover-stations.md)): seven
AWOS reported FEW until new equipment (remarks AO1 to AO2) arrived
between 2002-08-27 and 2003-03-04, and none has since; beside a nearby
ASOS, a no-FEW AWOS reports SCT where a FEW-reporting AWOS gives FEW, and
agrees about ceilings as often. Open-Meteo's start of run agreed with each
station's ceiling call more often than the NWS at all fourteen stations
fetched 2026-10-11, and neither forecast reads much differently at a
no-FEW station.

Ceiling heights, compared 2026-10-13 ([ceiling-heights.md](ceiling-heights.md)):
the NWS ceiling was within 700 ft of KPMV's on half the hours both had
one, a median error of one 100 ft step by band; it seldom forecast a
ceiling under 500 ft (41 hours against 149 reported). Open-Meteo has no
ceiling figure; its low band marks a ceiling of 3,000 ft or lower on 92
to 93% of those hours without placing it. Whether the card should say so
is open.

## Done: counting this browser's Open-Meteo calls

The maintainer, 2026-10-31: first track the usage. Built the same day.
Each attempt at an Open-Meteo request (`fetchJson`'s `onAttempt`, so a
retry counts every try, as the server charges) is recorded with its
charge by Open-Meteo's formula (`openMeteoCallWeight`,
`src/domain/openMeteoUsage.ts`: variables over ten, times days over
fourteen above fourteen, never under 1) and by how it ended: the weight
when answered or timed out on this side (the server had the request); 1
on an HTTP error, the limiter's 429 included; nothing when it never
arrived. In memory and this browser's localStorage
(`src/api/openMeteoUsage.ts`, pruned to the last fourteen UTC days). Data
health shows today's and this hour's requests and calls beside the free
limits (10,000 a day, 5,000 an hour, per address), says other browsers on
the address share the limits unseen, and lists the fortnight by UTC day.
The summary's windows are the clock's; the limiter's roll from the second
of each client's first request (`RateLimiter.swift`, read again
2026-11-04, correcting the 10-31 reading), so the UTC day is an
approximation, close while the site is used around the clock. Two tabs of
one browser merge their records on each write; a restored fortnight shows
on the first render; an answered request whose body will not parse counts
once. It cannot see any other browser's requests or the server's tally;
to read typical usage, open Data health on a device that has been showing
the site and expand "By day".

**The headers appeared, and are exposed (read 2026-11-04 07:35Z).** The
API answered the app's winds request with `X-RateLimit-Cost: 9.6` (the
formula's figure exactly), `X-RateLimit-Limit: 600.0`,
`X-RateLimit-Remaining: 577.4`, `X-RateLimit-Reset` and
`X-RateLimit-Window: 60`, and names them all in
`access-control-expose-headers`, so a browser may read them. They carry
the window with the least remaining, ties to the later reset (`quota()`,
same reading): on a quiet address the minute's, and the hour's or the
day's only once its remaining falls under the minute's, that is, once the
day has about 9,400 calls on it, which is the signal the refresh-slowing
idea below asked for. Built the same day at the maintainer's word:
`fetchJson` hands the answer's headers to its caller, the Open-Meteo path
keeps the newest answer's figures (`parseRateLimitHeaders`, `ServerQuota`,
in memory only), and Data health prints them under the browser's count
("Open-Meteo's own count for this address, from its answer 3 min ago:
577.4 of 600 calls left this minute, every browser on the address
included; that request cost 9.6"). Checked in a production build without
fixtures through the proxy at 1280 and 320 px: the line showed, no
sideways scroll.

The maintainer, 2026-11-04: are we logging usage over time? The browser's
own count is, for fourteen days; the server's figures were not. Built
2026-11-05: each request record carries the server's reading from its
answer (`s`: remaining, limit, window), stored with the record, and the
By-day table has a fourth column, "Server's tightest" (`tightestOf`,
`UsageDay.tightest`: per UTC day the fewest calls the server reported
left, the later reading on a tie), the address's nearest approach to a
limit as this browser saw it, without a backend. Checked at 320 and 390 px.

## Maybe, later: slow the refresh when calls run high

The maintainer, 2026-10-31: could the refresh slow to every 15 minutes
when calls exceed a threshold? Not built; noted for after the counting
has shown typical use. It would take a threshold on the server's
`X-RateLimit-Remaining` (now readable), the winds timer (`REFRESH_MS`,
`src/hooks/useWeatherData.ts`) taking a longer interval while over it,
and a Data health line saying so. The cost is what the ten-minute refresh
buys: a new HRRR run reaches Open-Meteo between :20 and :59
(docs/run-split.md), and a fifteen-minute refresh sees it up to five
minutes later. A refresh rate, not a weather judgement; the line that
says it is slowed must still be a fact, not advice.

## Open-Meteo's call counting: the winds request counts as 9.6 calls

Found by the 2026-10-31 re-reading of Open-Meteo's pages
(docs/open-meteo-terms.md, "Read again 2026-10-31"): the pricing FAQ
defines an API call as more than 10 variables or more than 2 weeks, so
the winds-aloft request's 96 hourly variables for two days
(`openMeteoHourlyVariables`, `src/domain/normalize.ts`) are about 9.6
calls, and a browser refreshing every ten minutes makes about 1,400 a day
plus the outlook's 144. **Settled the same day, from the source:** the
free API's server is open source and its limiter charges every free
response the FAQ's weight (same doc, with the files and formula): 9.6 for
the winds request, 1 for the outlook. The limit is per address, each
reader's own, so the exhaustion test the maintainer proposed could never
reach a reader and would have cost the sandbox's shared address its day
and run against a service whose README asks for fair use; no test, no
warning.

The exposure: 10.6 calls a refresh, 144 refreshes a day for a tab left
open and visible (`usePolling` stops the timer while hidden), about 1,500
a day; a phone looked at for ten minutes costs 11 or 21. Seven jumpers on
the DZ's Wi-Fi for an afternoon are nowhere near 10,000; seven displays
showing the site all day behind one address would cross it, and the
winds card would fall back to NOAA's FD winds until midnight UTC. Every
one of the 96 variables is consumed (temperatures in the table, which
`interpolateWindsAloft` interpolates between levels, heights to place the
levels, cloud covers on the Ceiling & sky card), so nothing
drops for free. The levers, each with a cost: the seven extra pressure
levels beyond Schulze's (`OPEN_METEO_EXTRA_PRESSURE_LEVELS`, 28
variables, about 6.8 calls instead of 9.6) at the price of the rows they
decide; or a slower refresh (fifteen minutes about 1,000 calls a reader a
day, thirty about 500) at the price of catching a new HRRR run late. The
second forecast day (`forecast_days=2`) costs nothing (the weight scales
with days only above fourteen). The maintainer's call.

## Sent: this app on Open-Meteo's list of users (open-meteo/open-meteo#2300)

Open-Meteo's README asks users to add their app to its list, and this
app qualifies (winds aloft, cloud cover, the outlook). Its terms and
licence were read 2026-10-23 (docs/open-meteo-terms.md): the site met
them; the repository's comparison docs, two figures and `data/parity/`
archives lacked credits, and each now has one. The README's list was read
2026-11-04 (one line per entry, Apps alphabetical, a second link in
parentheses; one entry, not a second under Repositories, which holds
things used as code). The entry, in the maintainer's wording:

    - [LSPC Weather](https://amelia-m.github.io/lspc-weather/) Skydiving
      weather dashboard for one drop zone (Lincoln Sport Parachute Club,
      Nebraska): winds aloft by altitude for freefall drift, cloud cover
      and a 10-day outlook from Open-Meteo beside the NWS forecast and
      the nearest METAR. Free, open source, no account.
      ([source](https://github.com/amelia-m/lspc-weather))

Sent by the maintainer on 2026-11-04 as
<https://github.com/open-meteo/open-meteo/pull/2300>, one commit, no
conflicts; open with no review as of 2026-11-10 (from the sandbox only
the page renders; the API answers 403 for a repository outside the
session's scope).

## Settled: the DZ's coordinates now sit on the landing area

Raised 2026-10-08 by the maintainer, from Mark Schulze's map: the app's
point (40.8675, −96.11) and Schulze's preset for the club were both in the
field south-west of the runway, downhill from it. Jumpers land north or
east of a barbed-wire fence west and north of the runway: on the runway,
the alfalfa field east of it where students are aimed, and the pea gravel
near the north-east corner by the buildings. The same day she gave the
middle of the landing area by the pea gravel, 40°52'13.0"N 96°06'30.5"W,
and `SITE.dz` moved there (40.8703, −96.1085: four decimals, since
api.weather.gov's points endpoint refuses more). It is the same
Open-Meteo cell and the same NWS gridpoint (OAX 77,42), so no forecast
changes; Open-Meteo's ground there is 355 m (1,165 ft) against 349 m at
the old point, so the 10 m wind now stands above the field's published
1,182 ft and the Surface row is that wind itself (`isSurface`); KPMV is
61° from it rather than 60°. The link to Schulze's page carries the new
point; his own list's pin for the club is still in the south-west field
(1,132 ft on Open-Meteo's terrain). Logs before 2026-10-08 are at the old
point.

## Surface rows against the measured wind: scripted, run again

The comparison of both forecast Surface rows against KPMV's measured wind
(first by hand 2026-10-08 over 156 hours: the 10 m row nearer in 104,
Schulze's in 23, tied in 29; docs/markschulze-altitude-reference.md,
"Which Surface row is nearer the measured wind") is
`scripts/surfaceRows.ts` since 2026-10-18 (79 hours at the landing area,
the same result). Run again 2026-10-28 over 306 hours from 2026-09-24:
202, 41 and 63 ("Again, to 2026-10-27"); and 2026-11-05 over 369 hours
when the maintainer asked whether the week's changed weather was worth a
look: 249, 47 and 73, and over the eight new days alone (61 windier
hours, KPMV median 7.7 kt) 47, 6 and 8, both rows further above the
measured wind than before ("Again, to 2026-11-04"). The script takes
`--from` and `--to`; the logs it needs are archived daily as
`data/parity/parity-logs-<day>.jsonl.gz` (pass them to `--logs`), so a
re-run in another season is the KPMV fetch from IEM and the script. Still worth re-running in
other seasons.

## Which forecast run the winds-aloft request is served

**Settled 2026-10-27, as far as a sample can** (docs/run-split.md, "What
the sample found"): it is the clock, not Mark Schulze's next-hour
request. A new HRRR run reaches Open-Meteo's servers one copy at a time,
between about :20 and :59 (140 of 148 arrivals), and for some minutes
after each copy a request gets the new run or the old one, whichever
server answers. The sampler's two app requests a moment apart disagreed
in the same minutes (5.5% from :30, 0.2% to 1.5% before), with his tool
not involved; his hour in progress and his next hour mismatched at the
same rates in both halves of the hour. Counted, not explained: in 50 of
86 mismatched pairings his table differed from both of the app's answers
(his request on the other copy, or his cache), and 16 of 250 mismatched
with the newest run an hour or more old. Neither is worth another
sampler. The Winds aloft card (`WindsAloftPanel`) says why the two can
differ for a while.

How it got there. Seen 2026-09-23: the app and Schulze's tool, both
reading Open-Meteo, on different runs for the same hour. Checked
2026-09-24: his raw 700 hPa level matched `best_match`, `gfs_seamless`
and `ncep_hrrr_conus` exactly and none of `ecmwf_ifs025`, `gfs_global`,
`icon_seamless` or `gem_seamless`, so different models are ruled out; the
app's response carries no caching headers (`Cache-Control`, `Age`, `ETag`,
`Expires`), and no run time, only `generationtime_ms` and the values. The
sampler to 2026-10-05 (docs/source-parity.md) counted different runs in
114 of 1,611 same-hour comparisons, 2.5% on his hour in progress and
11.4% on his next hour (read after half past, since the card snaps to the
nearest hour), but the minute and the next-hour request change together,
so the logs could not tell a run's arrival from his tool's caching; the
"different run" flag is also the script's heuristic (two raw levels
within 150 ft more than 5° or 2 kt apart). A lead from the surface-wind
sample (2026-10-09): Open-Meteo's metadata API (`/data/<model>/static/meta.json`)
gives each model's last run and its availability time, and its
model-updates page says its redundant servers can differ "while the data
is being copied". **Logged since 2026-10-21:** each Schulze comparison
records the `ncep_hrrr_conus` and `ncep_gfs025` metadata, read three times
at once (`omRuns`, `RUN_DOMAINS`, `runsSeen`, scripts/schulzeCompare.live.ts); eight reads a
second apart on 2026-10-21 gave one run with two availability times, so
a run reaches the servers at different moments. `scripts/runAge.ts`
(src/domain/runAge.ts) counts the comparisons by minutes since the newest
run and by whether the reads disagreed:

    npx tsx scripts/runAge.ts --logs data/parity/parity-logs-*.jsonl.gz

The comparisons were too few (9 judged, 2 flagged, to 2026-10-22), so the
run-split sampler ran every four minutes from 2026-10-23 to 10-27, asking
the tool for both hours (`hourOffset=0` and `=1`) and the app twice; its
1,291 records are
`data/parity/runsplit-2026-10-23-to-2026-10-27.jsonl.gz`, the result is
at the top of this section, and the workflow is deleted.

## Surface wind: which forecast source

**The maintainer asked, 2026-11-10:** the Hourly wind card reads the NWS
and "Open-Meteo seems to have less error"; can the card take a toggle, or
was there a reason for keeping the NWS? Read that day from the figures on
file (`public/wind-errors/summary.json` as rebuilt 2026-11-09, and
docs/surface-wind-sources.md), forecast minus KPMV's report, in knots:

| series, against KPMV | hours | speed: median, mean | gust (where reported): mean |
|---|---|---|---|
| NWS from NOAA's archive, latest issuance, 2026-04-01 to 11-09 | 5,189 | 0, +0.1 | +1.7 (1,050 h) |
| Open-Meteo's archive, start of run, the same span | 5,189 | +1, +0.6 | +2.9 (1,051 h) |
| NWS hour, the standing sample, 2026-10-09 to 11-08 | 1,595 | −1, −0.6 | +2.6 (396) |
| Open-Meteo hourly, the same sample | 1,595 | +1.2, +1.2 | +5.2 (396) |

The median miss, sign aside, is about 2 kt for every series. What differs
is the lean: the NWS a little low or centred, Open-Meteo a knot high, and
on gusts Open-Meteo about twice as far above the report; on direction
Open-Meteo leans less (+5° against +9°). So the data do not say
Open-Meteo has less error; neither is clearly nearer, and Open-Meteo's
gust runs higher.

Why the card reads the NWS: the Hourly wind chart and the Forecast flag
read one series (`snapshot.hourly`), so what the flag says is what the
chart draws, the fault the flag was built to close (CLAUDE.md); the
maintainer's call of 2026-10-30 put Open-Meteo's 10 m wind on the Winds
aloft card's Surface row and nowhere else; and the card's standing gust
note (`FORECAST_GUST_NOTE`) is the NWS gust's record. A toggle that
switched the chart alone would split chart and flag; one that switched
both would move when the flag fires (Open-Meteo's gust is about 2.5 kt
higher) on a reader's setting. The app's Open-Meteo request carries two
days of 10 m wind and no gust; the card's horizons run to seven days.

Options, for the maintainer: (a) leave it, with the comparison above as a
standing note beside the NWS series, the gust note's pattern; (b) draw
Open-Meteo's 10 m wind as a second, labelled line on the chart, the flag
staying on the NWS; (c) a toggle switching chart and flag together, the
flag naming its source. Recommended: (a) or (b), since neither changes
when a flag fires on a reader's setting, and the figures do not favour a
switch.

**A first reading, 2026-10-30; the sampler runs on** (docs/surface-wind-sources.md,
"The first three weeks"): over 1,217 reports from 2026-10-09 to 10-30
every source missed by a median 2 kt; the NWS hour ran a little low
(signed mean −0.64 kt) and Open-Meteo's hourly, 15-minute and current
values a knot high (+1.0 to +1.1), being one 15-minute series read three
ways, so `minutely_15` and `current` add nothing over the hourly value
here. On 294 reported gusts the NWS ran +2.3 kt and Open-Meteo +4.3. The
maintainer, 2026-10-30: one season is a brief window; keep logging over
seasons, times of day and kinds of weather. So the sampler runs on
without an end date, every seventeen minutes, archived monthly and the
`#wind-errors` page rebuilt weekly; a reading in another season is
`scripts/surfaceWindSummary.ts` over every `data/parity/surfacewind-*`
archive. The other schedules were checked the same day for the same
minute-of-hour lock: `comparisons.yml` runs on eight fixed minutes, but
the question its minute figures fed is settled and `#parity` counts runs;
`forecast-keep.yml` snapshots at :23 on purpose; the daily runs read one
report a day. Nothing else samples at a cadence.

The question as first put, 2026-10-09: whether Open-Meteo's `minutely_15`
or `current` 10 m wind forecasts KPMV better than the NWS hour or
Open-Meteo's hourly value; a two-hour sample settled how the sources are
built, not accuracy. Also seen: the NWS gridpoint is served from caches
up to an hour old (docs/nws-gridpoint-age.md, 2026-10-23), and
Open-Meteo's hourly gust equals the 15-minute step on the hour (above,
"The outlook's daily gust maximum"). Since 2026-10-23 Open-Meteo's own
archive gives six months beside it ("Open-Meteo's archive"): start of run
a knot high by day and centred at night, its gust high in 64% of KPMV's
gusting hours. Over the sample's own days the archive's start of run was
centred where the sample's hourly read +0.8; worked out 2026-11-12
(`scripts/omArchiveVsSample.ts`; same doc, "Worked out 2026-11-12"): the
value the live API served sat +0.65 kt over what the archive later held
for the same hour (246 hours), +1.15 at night and +0.16 by day; +0.61
over 534 hours to 11-08. **Why, worked out 2026-11-13** (lead time;
`scripts/omArchiveLead.ts`, `src/domain/liveVsArchive.ts`; "Addendum
2026-11-13"): the archive's "start of run" value equals the live API's
value at lead 0, the run's own hour, in 5,451 of 5,554 values, against
256 of 5,570 at lead 1; the hour under way is always at lead 1 or 2 (a
run arrives about ninety minutes after its hour), so the gap is the
forecast's first hours against the run's own hour (+0.50 kt at lead 1,
+0.69 at 2, +0.74 at 3; at night +0.72 to +1.12, by day +0.27 to +0.38).
Asking later in the hour moves the live value only about 0.15 kt nearer.
The archive is at a lead no live forecast has. Open, for the maintainer:
the `#wind-errors` page's archive section is labelled "start of run"
(`omArchiveSection`); "the run's own hour" would say what it is.

## Done: the observation beside the forecast; not the forecast beside the observation

Asked 2026-10-30, after the surface-wind sample's first reading: (1)
KPMV's observed wind under the Winds aloft card's Surface row, so the
comparison happens where the forecast is read, recommended since the
observation is the fact and belongs beside the forecast, labelled; (2)
Open-Meteo's forecast 10 m wind beside the observation on the Surface
wind card, not recommended, since the card's bar, limit lines and flags
are the report's and a forecast figure beside them invites reading the
limits against it. **The maintainer's answers, 2026-10-30:** yes to the
first, no to the second. Since 2026-10-31 the Winds aloft card shows
KPMV's latest report under its table ("Observed at KPMV (11 mi ENE of
the DZ), <time>: S 190° 12 kt, gust 22 kt. A report, not a row of the
forecast above."), with a test; the Surface wind card shows no forecast
figure.

## Done: a note on the card about the forecast gust

The kept forecasts' gust ran above KPMV's reported gust in 45 of 53
gusting hours (docs/kept-forecasts-vs-kpmv.md, "Gust, closer"), so a
forecast flag may name afternoons the station does not report as gusty;
changing the flag would be a threshold of the app's own, so the option
was a standing note. The maintainer, 2026-10-23: "depends how consistent
the difference is"; 53 hours would not settle it. NOAA's NDFD archive
holds the wind grids beside the sky and ceiling (`wmo/wspd/`,
`wmo/wgust/`, `wmo/wdir/`; `wmo/wgust/2026/04/01/` holds hourly files,
`YWAZ88_KWBN_…`, at :47), already matched to the API's `windGust` 42
of 42 hours on 2026-10-13 ("Forecasts kept for later", below), so six
months were read the same day (docs/nws-gust-archive.md): 964 gusting
hours at the latest issuance, above in 605, the same in 93, below in 266,
+1.5 kt on average; of 111 gusty days, 54 within 2 kt, 42 more than 2 kt
high, 15 more than 2 kt low; low (−0.6 kt) on reported gusts of 23 kt or
more; at the Student profile's 12 kt, the forecast at or over it in 2,477
hours and KPMV in 1,055, 41 of those under in the forecast. Run again
2026-10-27 to 10-25 ("Read again 2026-10-27"): 978 hours, 615, 93, 270,
+1.51 kt; the three added days changed nothing. The forecast gust was
never under the forecast wind, so those counts are the flag's own; the
speed was centred over six months (+0.13 kt).

**Built 2026-10-28**, the maintainer's call ("yes, with a note about the
typical range of the magnitude of the difference"): `FORECAST_GUST_NOTE`
(`src/config/forecastGustNote.ts`) on the Surface wind card gives the
side (above in 63% of 978 gusting hours, the same in 10%, below in 28%),
the typical size (half the differences 3 kt or less, nine in ten 8 kt or
less, mean +1.5 kt), that it ran a little low on reported gusts of 23 kt
or more, and the 6 kt it sat over the steady wind when no gust was
reported, dated and linked to docs/nws-gust-archive.md; a test holds the
figures to the doc. No colour, no threshold; the flag reads the forecast
as issued.

## Done: a forecast lowest cloud base from the NBM

Asked 2026-10-24: does the dashboard have both the ceiling and the lowest
cloud base? For the latest report, yes (the Sky line lists every layer);
for the forecast only the ceiling, since the NWS gridpoint has no
lowest-base element. usairnet's "Lowest cloud base" row is the NBM's
`LCB`, readable from NOAA's open data bucket (CORS header sent; 28 MB
files, so the relay cuts out KPMV's block); MDL's key, read 2026-10-26:
hundreds of feet, -88 for unlimited, the base "whether or not a ceiling
is present (could be FEW or SCT layer)" (docs/usairnet-parity.md, "Where
usairnet's rows come from"). **Built 2026-10-27**, the maintainer's call
that morning: a "base" row on the Ceiling & sky card through the relay's
second path (docs/nbm-lowest-cloud-base.md).

## Done: the #wind-errors page refreshes weekly

Since 2026-10-23 the weekly ceiling data refresh
(`.github/workflows/ceiling-data-refresh.yml`) also rebuilds the
`#wind-errors` page's data file from the kept snapshots, the week's KPMV
reports and the surface-wind archives, at the maintainer's request, and
fetches Open-Meteo's archived 10 m wind and NOAA's NDFD wind, gust and
direction each week, so the page's archive sections run from 2026-04-01
and keep growing. A rebuild holding less than the published file is not
copied in; a wind-side failure leaves the wind file as it was, commits
the ceiling data, and fails the run so it is seen. The docs' wind figures
are dated readings the weekly run does not redraw. Its first run on a
runner, 2026-10-26 (run 40340551073, started 14:32Z, nearly seven hours
after its 07:41Z cron, as the week before's was): every step passed, the
four archives committed as "Ceiling and wind data to 2026-10-25"
(2f67fd3), the deploy and live-site check passed, the kept section's
latest-issuance row went from 223 to 296 hours and the archives' from
about 4,790 to 4,862. Nothing to fix.

## Forecasts kept for later

Started 2026-10-13 at the maintainer's request: where no archive holds a
forecast the dashboard shows, keep it now. As read that day: the NWS
gridpoint's sky cover and ceiling are archived in NDFD
(noaa-ndfd-pds.s3.amazonaws.com, `wmo/sky/` and `cig/`; each checked value
for value, docs/cloud-cover-sources.md, docs/ceiling-heights.md), as are
visibility, wind speed, gust and direction, temperature, dew point and
rainfall (`vis`, `wspd`, `wgust`, `wdir`, `temp`, `td`, `qpf`; checked at
the drop zone, below); not archived are the hourly rain
chance (NDFD has only a 12-hour `pop12`, the highest hourly chance in its
12 hours, from which the hours cannot be got back), the thunder chance
(no element) and rainfall past day 3 (the API's `quantitativePrecipitation`
ran to day 8; NDFD's `qpf` has only the three-day headers). Open-Meteo's Historical Forecast
and Previous Runs APIs hold hourly forecasts, the winds aloft among them;
the 10-day outlook's daily figures as the card asks for them
(`precipitation_probability_max` in particular) are not held.

`.github/workflows/forecast-keep.yml` keeps, once an hour, every
gridpoint field the card reads and the outlook as the card asks for it,
on the `forecast-archive` branch (`data/YYYY/MM/DD/HHMMZ.json.gz`, about
4 KB each), which also gives the lead a reader saw. Since 2026-10-15 the
ceiling-error chart reads their `ceilingHeight`; since 10-17 the same
page scores their rain and thunder chances against KPMV
(docs/forecast-chances.md); since 10-22 their wind, gust, direction,
temperature, visibility and rainfall have a first reading
(docs/kept-forecasts-vs-kpmv.md, by hand).

**The keeper does not run hourly on a cron line.** By 2026-10-15 GitHub
had started its `23 * * * *` schedule 10 times in 47 hours, the
throttling the comparison sampler met. The maintainer chose the loop on
2026-10-16: `scripts/forecastKeepLoop.sh` runs up to 340 minutes, keeps a
snapshot at minute 23 of each hour and pushes each as taken, and each run
first queues its successor with a `workflow_dispatch`; a three-hourly
schedule restarts it if a dispatch fails; a run that loses an hour runs
to its end and then fails, so the loss shows. Tried before merging
against a throwaway copy with 30-second spacing (two snapshots pushed
under distinct names, exit 0; with pushes refused, nothing pushed, exit
1). First handoff read 2026-10-17: every hour from 18:23Z on the 16th to
00:23Z on the 17th had its snapshot, against four in the 17 hours before.
A "cancelled" dispatch in the run list is the schedule taking the queued
run's place under `cancel-in-progress: false`, not a lost hour; a gap in
the branch's file names is what would show one.

What the loop involves, read 2026-10-16 and on GitHub's own pages
2026-10-20 ("KOFF's TAF", below): Actions is free for standard hosted
runners in public repositories (a job looping around the clock is about
43,000 minutes a month, many times the Free plan's private-repository
quota); a hosted job stops at 6 hours and a run at 35 days, so a loop is
a chain of starts; scheduled workflows in a public repository are
disabled after a stretch of inactivity; the terms bar "any other activity
unrelated to the production, testing, deployment, or publication of the
software project", and a keeper whose records check this project's own
forecasts is arguably within it, as the surface-wind sampler is. A loop
makes each start count for hours, but not arrive on time: the sampler's
five-hourly starts covered 57% of the time from 2026-10-09 to 10-14 and
96% since; a queue of one waiting start is what closes the gaps. What it
buys: the forecast a reader saw in the hour before a jump, which a
snapshot every 3 to 6 hours misses and cannot be fetched later.

### NDFD against the API, element by element (2026-10-13)

`scripts/ndfdApiCheck.py` read api.weather.gov's gridpoint for the drop
zone (OAX/77,42, `updateTime` 17:31:36Z) and, around 18:00Z, the CONUS
NDFD files for each element issued either side of that update, decoded
at the nearest grid point (0.87 km away); its output is
`data/parity/ndfd-api-check-2026-10-13T1800Z.jsonl.gz` (`--from` prints
the comparison again). Compared in the office's unit (whole knots, whole
°F, visibility to 0.05 mile, rainfall per 6-hour period in mm). The
issuance at 17:46Z, the first after the API's update, matched the API at
every hour: visibility 30 of 30, wind speed, gust and direction and
temperature and dew point 42 of 42 each, rainfall 11 of 11 periods; the
day 4 to 7 files (the 97 and 87 headers, which carry wind, temperature,
dew point, gust on 97 only, and `pop12`, no visibility or rainfall) 16 of
16 hours each. The issuance at 17:16Z, before the update, differed by 1
°F at 16 hours and by up to half a mile at 9 hours of visibility: what
the API served from 17:31Z was in the next issuance, 15 minutes after
the update. One pair shows that much, not how long an edit can take.

The 17:16Z visibility file's last two hours decoded as −16,091,830 m,
−9999 miles to the metre: a no-data fill. Every message in both files
holds that one negative value and no other, at about 1.5 million of the
grid's 2.95 million points in the first hours (the Pacific off
California among them) rising toward the end of the 30-hour span, the
drop zone among them at 22Z and 23Z in the 17:16Z file; the files declare
no bitmap and no missing-value management (`bitmapPresent` and
`missingValueManagementUsed` both 0, `grid_complex` packing), so a decoder
hands the fill back as a number. Every element is non-negative, so the script counts a
negative value as missing; a reader of the archive has to do the same.
NDFD packs m/s, K and m to about a tenth (5 kt comes back 5.05); in the
office's units the figures are the same. `pop12` equalled the highest of
the API's hourly chances in all 12 standard periods from day 1 to 7; a
file's first `pop12`, from its own reference time, is not a standard
period. The 88 and 87 headers are the same grids on a 5 km mesh and held
the same figures here. One moment at one point says the archive and the
API were the same forecast that hour, not whether a past day's archive
was ever edited after the fact.

## The ceiling chart's old artifact

The ceiling-error chart moved on 2026-10-16 from a private claude.ai
artifact to the site (`public/ceiling-errors/`, docs/ceiling-heights.md,
"The chart"). Compared the same day: the artifact's data file was the
site's byte for byte, its page older, and every published version was a
commit first (`git log --follow public/ceiling-errors/index.html`), so
nothing would be lost. Deleted 2026-10-17 at the
maintainer's word; its link no longer opens.

## Settled: the ceiling data refresh's first runs on GitHub

`.github/workflows/ceiling-data-refresh.yml` (added 2026-10-17) had been
run step by step in a scratch copy but never on GitHub. On 2026-10-19 no
run had appeared by 14:01Z, 6 h 20 min after its 07:41Z slot, as this
repository's other scheduled jobs started late the same days (the 13:00Z
sky-parity run at 16:10Z on 10-18, the live-site check three hours
late); it was not dispatched by hand (`gh workflow run ceiling-data-refresh.yml
--ref main` would cover the same days), since a run commits to `main`. It
ran at 14:57Z (run 39273713027, every step green, a minute long): one
commit, "Ceiling data to 2026-10-18" (`b46f05d`), a `ceiling-` and a
`metar-` file and the data file (KPMV's reports to 10-18 23:55Z, the
drop-zone rows from 4,643 to 4,691 hours, 86 kept snapshots from 25); the
deploy it dispatched succeeded. The live-site check did not follow that
deploy, since deploys dispatched by a workflow's token raise no
`workflow_run` event; the check now starts from `deploy.yml`. Ran again
2026-10-26 (2f67fd3). Settled by the maintainer on 2026-10-20: a ceiling
and a METAR file every week (about 15 KB) rather than merged archives,
since the repository's growth (docs/ceiling-heights.md, "Repository
growth") is nowhere near a risk; the schedule stays unless they change
it.

## Viewing the deployed site from the sandbox

Settled 2026-10-17, nothing for the maintainer to do. Chromium here
rejects the egress proxy's certificate because its trust store
(`~/.pki/nssdb`) is empty and filling it needs NSS's `certutil`, not
installed. Not needed: `--ignore-certificate-errors-spki-list` takes the
SHA-256 hashes of public keys to trust; given those of the bundle's
proxy CA certificates (`/root/.ccr/ca-bundle.crt`, subjects with
`O = Anthropic`) and the session proxy as its proxy, it loaded the live site,
and without the flag failed with ERR_CERT_AUTHORITY_INVALID. The recipe
is in CLAUDE.md, "The deployed site in a browser"; the hashes are taken
from the bundle each time, so a rotated CA needs nothing changed. What
the first load found is under "Live-site smoke test" below.

## Issue #208: a 3 px sideways scroll at 320 px, seen once

The live-site check of 2026-10-24 at 04:43Z (run 40063461188, head
632789c) found Jumpers and Pilots 323 px wide at 320 px on both loads.
The run 19 minutes before, on the same app code (632789c was docs only),
passed, and so did every run since, so it was the data of that quarter
hour, and which element was past the edge is not known, because the
check recorded only the width. PR #210 (2026-10-25) positioned the 10-day
and TAF scrollers so their screen-reader labels cannot widen the page, a
candidate, not a finding. Since 2026-10-26 the check names the innermost
elements past the edge (`overflowReport`, `scripts/liveSiteDom.ts`). The
issue is the maintainer's to close.

## Issue #209: aviationweather.gov dated a TN a day early; and a timeout

The sky-parity run of 2026-10-24 (run 40110944332) failed one test on
Offutt's temperatures alone: `TX26/2420Z TN12/2510Z` in a TAF issued
241000Z, which the app put on the 25th at 10Z as written and
aviationweather.gov's decode put on the 24th, a day early. Read again
2026-10-26, their decoder dated 12 of 12 TX/TN groups across 374 CONUS
TAFs as written, so the fault is not constant or reproducible. The check
now asks whether each of the app's groups sits on the day and hour its
own text gives (`temperatureAsWritten`, `src/domain/taf.ts`) and, when
every one does and the sides differ only in time, prints a note instead
of failing. The run of 2026-10-25 failed the same test on a 20-second
timeout fetching the TAFs, as #147 did on the METAR; it opened no second
issue. Nothing for the code to fix; #209 is the maintainer's to close.

## Done: the NBM bulletin's header lost its version token (2026-11-03 12Z)

Found 2026-11-04 about 00:30Z: the relay answered `/nbm/KPMV` 502, "no
KPMV block in blend.20261103/23/text/blend_nbhtx.t23z", and the file had
the block; its header read " KPMV   NBM  NBH GUIDANCE" where every file
through the 11Z cycle read " KPMV   NBM V5.0 NBH GUIDANCE", and both
patterns required the token. Both take it as optional now, the relay
answers a block it cannot find in a file it read with 500 rather than the
bucket's 502, and the live-site check counts that.
docs/nbm-lowest-cloud-base.md, "The header lost its version", has the
files read. Deployed by Workers Builds on merge.

## Done: the sky-parity run of 2026-11-03, a 1 hPa QNH and a label too long

The daily run of 2026-11-03 (19:52Z) failed twice over and opened no
issue; found by reading the run list.

**The failure:** KOFF period 4's `QNH2972INS`, the app's 29.72 inHg
against aviationweather's `altim` 1007 hPa, where 29.72 × 33.8639 is
1006.43 and the check required the rounded figures to agree. Read the
same day through aviationweather.gov's TAF API for twenty USAF stations
(`https://aviationweather.gov/api/data/taf?ids=KOFF,KTIK,KBLV,KWRI,KDOV,KLSV,KSUU,KSKA,KRND,KFFO,KGUS,KMUO,KEDW,KBAB,KMCF,KCHS,KLFI,KSSC,KPOB,KDYS&format=json`):
70 pairs, 68 the rounded
33.8639 conversion; the two that were not were both 29.72 inHg (KOFF,
KBLV), both 1007, and no single factor fits all 70. The check now takes
the app's figure within 1 hPa of theirs (`scripts/skyParity.live.ts`),
which loses nothing: a misread is tens of hectopascals off.

**The missing issue:** the step that opens one issue per failed check
first creates the label with `gh label create --force`, and GitHub
answered 422: the sky-parity label's description was 113 characters
against a limit of 100, so the step died before the issue. The
descriptions are now under 100 (`LABEL_DESCRIPTION_MAX`, `CHECK_LABELS`,
tested), and the workflow goes on to the issue when the label command
fails, with a warning. The keeper's "cancelled" runs in the same list are
the known pattern ("Forecasts kept for later").

## Issue #256: aviationweather.gov answered the GFA link 502, once

The daily check of 2026-11-01 (18:09Z) failed "opens the GFA and the
SIGMET map" on a 502; the next run passed, and nothing in
`src/config/sources.ts` changed. The third one-off in this check (#147
and #238 were one timeout each). Done the same day at the maintainer's
word: `fetchWithRetry` tries once more on a 502, 503 or 504 as on a
timeout; a second in a row still fails, and any other status is the
finding (`RETRIED_STATUSES`, `tests/liveFetch.test.ts`). The issue is the
maintainer's to close.

## Issue #238: a timeout again, on the day the Chart Supplement edition changed

The sky-parity run of 2026-10-29 (run 40933195884) failed "parses the
METAR text the way aviationweather.gov decodes it" on a 20-second
timeout, as #147 did with a connect timeout; every other check passed,
among them the one that mattered that day: 2026-10-29 was the first Chart
Supplement edition on which the inferred AIRAC numbering and the
year-month form differed, and the link opened cycle 2611 with FAA's
search answering 200 (src/domain/chartSupplement.ts). The next day's run
passed. The maintainer closed #238 on 2026-10-31 (with PR #244 linked),
and #237 the same day. Nothing waits here.

## Done: the sky-parity issue's body, narrower, from the failed test names

Asked by the maintainer, 2026-10-31, reading #238's body: is it too
broad, and would more but narrower checks burn workflow runs? Proposed
and agreed: narrower issues, not more workflows, since Vitest already
knows which test failed. Done 2026-10-31: the workflow runs Vitest with
the JSON reporter beside the console one, and `scripts/liveIssue.ts`
(`src/domain/liveIssue.ts`, pure and tested) turns the report into one
issue per failed check, labelled `sky-parity`, `pilot-links` or
`sim-text` (`live-checks` when the run failed before the checks started),
titled by the failed test, with the failure's own message in the body and
a note when it was a timeout; the three checks' fetches go through
`scripts/liveFetch.ts`, which tries once more on a timeout (both issues
so far were a single 20-second timeout). Checked on a sample report, by
running the script on one, and by running the checks from here with the
JSON reporter; the checks' test timeout went from 60 to 180 s so a
second attempt is never cut off by Vitest.

## Issue #249: the hour stepper past the edge at 320 px, after 11:30 PM

The live-site check failed on the docs-only deploy of 2026-10-31 at
04:44Z: Jumpers and Pilots were 323 px wide at 320 px, the elements past
the edge the forecast hour stepper's `+1 h` buttons (`ForecastHourNav`).
The same build had passed at 04:19Z; what changed was the clock. The
readout prints the weekday only when the valid hour is on another local
day ("Sat 12:00 AM local"; `validWeekday`), and at 11:44 PM Central the nearest forecast
hour was Saturday's midnight; the whole readout sat in one nowrap span,
so the row overflowed its box, by 11 px in the sandbox's font and more in
the runner's. The daily run, in the morning, never met it. Fixed the
same night: the weekday is a word of its own before the span
(`tests/windsHour.test.ts` pins the markup). Measured 2026-10-31 05:20Z
in the runner's font (DejaVu Sans, wider than the sandbox's Inter): the
old markup ran to 298 px in Inter and 339 in DejaVu in a box ending at
289; with the weekday freed, 280 and 303, the page at 320 in both; with
"local" freed as well, 280 in both fonts. The maintainer closed #249 on
2026-10-31.

**Built 2026-11-05:** the live-site workflow's second leg (`late-evening`)
builds the fixture site, serves it on the runner and runs the same script
with the browser's clock at 2026-10-31T04:45Z in the DZ's zone
(`LIVE_CLOCK`), and the script measures each stepper row against its box
(`hourNavs`, `measureHourNavs`), a fault before the page widens. Run from
here: the fixed site passed every page; with the weekday put back inside
the span, Jumpers and Pilots failed at 320 px on the stepper rule alone.
Dispatched on the branch (run 42112228274) and on `main` after the merge:
both legs passed. Against live data a pinned clock would pick a forecast
hour the data does not hold, so the live leg never sets one.

## Issue #147: a timeout, not a disagreement

The sky-parity run of 2026-10-11 (run 38161231894) failed "parses the
METAR text the way aviationweather.gov decodes it" on its first request
(connect ETIMEDOUT to an aviationweather.gov address), so it compared
nothing; the same run's other requests and every daily run since passed.
Closed as not planned on 2026-10-17 at the maintainer's word.

## KOFF's TAF: no feed a browser can read carries it

**Done, 2026-10-27:** the relay is deployed at
`lspc-taf-relay.amelia-m.workers.dev` and the card reads Offutt's TAF
through it (docs/taf-relay.md, "Checked after deploying").

Why it was needed, read 2026-10-13: Offutt's TAF is issued by the USAF,
not the NWS. api.weather.gov has no product under any lookup; IEM has no
KOFF TAF since 2020 (nor KFFO, KBAD or KDOV), since its archive is built
from NWS text products; aviationweather.gov's API and NOAA's raw file
(tgftp.nws.noaa.gov/data/forecasts/taf/stations/KOFF.TXT) carry it but
send no CORS header. Offutt does not issue around the clock: the TAF of
Saturday 10 October 10Z ended "LAST NO AMDS AFT 1013 NEXT 1310", a gap
over the weekend and the Columbus Day holiday (Monday 12 October); read again 2026-10-20, a
weekday issue as expected. Offutt is about 20 mi from the DZ, KOMA 32,
KLNK 34. Until the relay, the card showed KOMA and linked Offutt's TAF.
Options put to the maintainer: a free Cloudflare Worker in their name
adding a CORS header; a workflow copying the TAF to the site or, via
`raw.githubusercontent.com` (which sends `access-control-allow-origin: *`
with `max-age=300`), to a data branch, 5 to 15 minutes behind; keyed services would put the key in the public
page.

On 2026-10-20 the maintainer judged the relay a small cost and
allowlisted `docs.github.com` and `developers.cloudflare.com`. Read that
day: GitHub's Actions limits (a hosted job stops at 6 hours, a run at 35
days, 20 concurrent jobs on Free, GITHUB_TOKEN 1,000 API requests an hour
per repository; Actions free for standard hosted runners in public
repositories) and its terms, which bar using Actions "as a content
delivery network or as part of a serverless application" and "any other
activity unrelated to the production, testing, deployment, or publication
of the software project": a workflow polling for a TAF to serve a page is
the serverless case, so that route is out on the terms, not the limits
(the keeper and the samplers gather data the pages are built from, which
reads as publication; not settled here). Cloudflare's Workers Free plan
allows 100,000 requests a day, resetting at midnight UTC, and 10 ms of
CPU per request, network waits not counted; the card's two relay requests
every 10 minutes per open page (288 a day) let the free plan cover about
347 pages open all day; the paid plan is $5 a month.

The relay was written 2026-10-20 (`relay/`, checked in Cloudflare's
runtime locally and end to end in a browser; docs/taf-relay.md) and
deployed 2026-10-27 once the maintainer created the account and connected
the repository (`TAF_RELAY_URL`, src/config/tafRelay.ts). Since
2026-10-20 the chain passes over a TAF past its valid time:
`fetchTafChain` (src/api/tafChain.ts) moves to the next station when the
latest TAF has ended or carries no forecast (`tafStanding`,
src/domain/taf.ts: `CNL` or `NIL`), the card names each station passed
over and why, a TAF whose end cannot be read is kept, and a TAF that ends
on screen says so until a newer one is fetched.

## Live-site smoke test

**Broken by the runner image, 2026-10-28 to 10-30.** Every run from
2026-10-28 16:52Z (the deploy of PR #236) to 2026-10-30 03:32Z (PR #239)
failed before the check started:
`ubuntu-latest` had become `ubuntu-26.04`, on which Playwright 1.56.1
would not install Chromium. The workflow opened #237 and commented at
each failure, which nobody read for two days (one deploy was docs only
and not waited for; two PRs waited but their summaries were written
before reading why). Fixed 2026-10-30 by pinning the job to
`ubuntu-24.04`, with a comment saying when to unpin. A failed live-site
run is not always a site fault; the issue body says so when `live.log` is
missing.

Run against live data on 2026-09-22, the first time the app had been
exercised against anything but the fixtures. Every source answered.
Settled: the winds-aloft valid time is right (0400Z shown at 04:01Z,
identical to Mark Schulze's tool at 13,000 ft); the TAF falls back as
designed (KOFF no product, KOMA yes, as `SITE.tafStations` predicts); the FD fallback was wrong and is
fixed (it printed the bulletin's 3,000 ft MSL wind as the Surface row);
the sky decode was wrong on live data and is fixed (a 2026-09-23
screenshot showed "Clear", "No ceiling", VFR and no flag under `OVC027`,
since api.weather.gov's `cloudLayers` was `[]` for seven reports; usairnet
decoded the same METAR as overcast at 2,700 ft; the normaliser now reads
the sky from the METAR text, CLAUDE.md); the Licensed profile reads
correctly with no flag and the gap named.

Exercised since: the deployed site in a browser on 2026-10-17 (how, in
"Viewing the deployed site from the sandbox"), at 1280, 390 and 320 px
with no sideways scroll and every source answering; Open-Meteo's two
requests failed on the first try as "blocked by CORS policy" and
succeeded on the retry, most likely the sandbox proxy's own failure on a
slow request, since Open-Meteo sends the header; the one 404 was
`/favicon.ico`, and since 2026-10-17 both pages name `public/favicon.svg`
(checked in a base-path build served locally: a 200 from both, no 404).
Then every page at every width on live data the same day, a Saturday
with KPMV gusting 18 kt: `#citations` at 320 px was 348 px wide on
unbroken URL-like words in a "read" line
(`weather.gov/epz/wxcalc_densityaltitude,`), fixed with `overflow-wrap:
break-word` on `.panel-body`; the radar card before its lazily loaded image sat at its
60 px minimum with the drop-zone ring floating, fixed by giving the
image its size (`RADAR_IMAGE_PX`, 600 by 550); the wide tables run past a
phone's edge inside their own scroll boxes by design. The live-site
workflow's first run on a GitHub runner (39057948085, after the
2026-10-17 deploy) passed every page with no note at all, so the
first-request failures are the proxy's, not something a reader meets.

## Settled: the Student profile models no canopy type, and needs none

BSR 2-1 H states two maximum ground winds for solo students: 14 mph on
ram-air canopies, 10 mph on round reserves. The app has one Student
profile with one band at the 14 mph figure, and the Surface wind card
says so. Two ways to close it, both needing a decision the code cannot
make: model canopy type (a second profile or a toggle, at the cost of a
control on the most-read card), or drop the round-reserve figure and
scope the profile to ram-air (cheaper, but it hides a published limit).
The maintainer's call, 2026-10-10: leave both until it is known whether
any student rig has a round reserve. A lead: most of the club's student
rigs carry an Aerodyne Smart reserve, whose maker's page (read
2026-10-26) describes a 7-cell canopy with glide and flare, a ram-air
reserve though the words are not used.

**Known, 2026-10-26, the maintainer's word: no student canopy at LSPC has
a round reserve.** So neither option is taken as written: no canopy model
is built (dead weight here), and the published figure is not dropped
(BSR 2-1 H still states it). The Surface wind card, the hourly chart's
legend and the Student flag name the 10 mph figure as before and, where
each says what it leaves unchecked, add that no student rig at LSPC
carries a round reserve, with the source and date
(`STUDENT_ROUND_RESERVE_FACT`, `windBandCaveat.notHere`,
`src/config/thresholds.ts`). A fact about the DZ from its maintainer, not
an instructor's sign-off, so A1 on `#citations` still asks an instructor
to confirm it for every student rig, and A5's question about the waiver
reaching the figure is marked moot while it holds.

## Winds aloft

The sub-surface question that sat here is settled and fixed: pressure
levels below the model's terrain are dropped in `normalizeOpenMeteo`.
Evidence, the measurements and the sources that could *not* be read are
in [`subsurface-pressure-levels.md`](subsurface-pressure-levels.md). The
share this entry used to quote (~4%, rising to ~15%) was a property of
the **fixture**, which sets `elevation: 360`; live Open-Meteo returned
349 at the point used until 2026-10-08 (355 at the landing area since),
which put the sub-surface share at 0% in all 384 hours. The fix is worth
having anyway: which side of that 10-metre line the DEM lands on is not
something this app controls, and an hour missing `wind_speed_10m` would
have built the Surface row 70% out of a wind stamped below ground.

## Radar card: a pin at the drop zone

**Done**, approach 2, on measured georeferencing: `RADAR_IMAGE_GEOREF` in
`src/config/site.ts` carries the constants and the method, and
`radarImageFraction` in `src/domain/radarGeo.ts` derives the position.
Measured 2026-09-22: the RIDGE "standard" image is equirectangular over a
bbox square in degrees (4.287° a side), centred on the radar in longitude
and 0.060° north of it in latitude, rendered into 600×550 px; fitted by
projecting ~11,000 county-boundary vertices into the image, median
residual 0 px, 90th percentile 1 px, and repeated on KUEX and KDMX to
±0.002°. NWS publishes **no** georeferencing for these files (`/ridge/standard/`
holds GIFs and nothing else, no world file, no `.aux.xml`), so if NWS
changes the product the marker moves silently: re-measure with the same
method. The obvious assumption that the image is centred on its radar is
wrong in latitude by 8 px (~7 km); `tests/radarGeo.test.ts` fails if the
offset is simplified away. The header and footer bars are drawn over the
map, so `radarImageFraction` returns null under them.

Approach 3 (centring the interactive-radar link on the DZ): the
`?settings=v1_<base64>` parameter is base64 JSON, read from the site's
bundles on 2026-09-23 ([`radar-interactive-link.md`](radar-interactive-link.md)),
and the reading said a single-station view is re-centred on the radar
once the station list loads. **Settled 2026-10-28 in a browser** (same
doc, "Settled in a browser"), once the maintainer allowlisted the
viewer's basemap, tile and geocoder hosts: a KOAX station link with its
centre on the DZ (B) settles centred on KOAX; the mosaic (C), the
"weather for a location" view (D) and the `/location` quickset (E) settle
centred on the DZ. So approach 3 as asked is not possible. **The
maintainer's call:** keep the plain station link (KOAX's own product,
the DZ off screen until zoomed out), or link the DZ-centred mosaic (C) or
the location view with a marker (D), which show the national composite.
`scripts/radarLinks.mjs` opens any of them again.

## Mark Schulze's Winds Aloft: AGL or MSL?

**Settled: AGL.** Evidence and a re-check recipe in
[`markschulze-altitude-reference.md`](markschulze-altitude-reference.md).
The winds-aloft card says so, since it is the cross-check it sends
jumpers to.

## More sources to compare against

Amelia flagged these on 2026-09-30 as possible comparison sources, alongside usairnet and Mark Schulze's tool:

- <https://jumpslut.com/directory/ne/lincoln-sport-parachute-club/>, the club's own entry on jumpslut.com
- <https://jumpslut.com/directory/weather/>, that site's weather directory
- <https://www.windy.com/?40.868,-96.078,13>, Windy, centred near the drop zone at zoom 13.
  That point is about 1.6 mi east of the DZ point in `src/config/site.ts` (40.8703, -96.1085, the landing area since 2026-10-08); whether the difference matters depends on the model's grid spacing.
  (An earlier link, <https://www.windy.com/?39.500,-98.350,4,p:favs>, was centred on the middle of the US with the favourites panel open.)

Nobody has opened any of them yet, so it is not known what each shows (observation, forecast, winds aloft), which feed or model it reads, or whether it can be fetched from a script.
Neither `jumpslut.com` nor `windy.com` is on the sandbox allowlist, and Windy renders in the browser, so a page scrape may not work there.
First step: open each, note what it displays and its source, then decide whether it earns a `scripts/*.live.ts` comparison and a row on `#parity`.

## Club background: USPA article on the club's 60th year

<https://www.uspa.org/uspa-news/making-a-sport-of-itlincoln-sport-parachute-club-celebrates-60-years>, flagged by Amelia on 2026-09-30.
Not a weather source.
It is a USPA news piece about the club, kept here as possible background for the README or the drop-zone details the app states.
Not yet read, so nothing in it has been checked against `src/config/site.ts` or anything else in the repo.
