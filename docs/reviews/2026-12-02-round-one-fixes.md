# What was done with each finding of the three reviews of round one (2026-12-02)

Written 2026-12-02 by an agent (Claude Code) working lane E of `docs/dz-build-brief-2026-12-02.md` on the branch `claude/dz-fixes-config`, cut from `claude/dz-round2` at `36dbc6d`. The three reviews are beside this file (`-naive`, `-adversarial`, `-bugs`) and are not changed. Every finding in them has a row below, by its own title, with one of four marks:

- **fixed**: the commit, and the test that fails when the fix is taken out. A document fix has no test.
- **not a fault**: with the reason.
- **the lookup's (left)**: it concerns the setup lookup (`src/domain/dzSetup.ts`, `scripts/dzSetup*.ts`, `tests/dzSetup.test.ts`, `docs/dz-setup-lookup.md`), which this lane was told not to touch: whether that tool stays is the maintainer's to say. Nothing was done.
- **left for the maintainer**: the question is in full under "Left for the maintainer", by its number.

Counts: 89 findings (36, 20 and 33). **Fixed 57, not a fault 1, the lookup's 22, left for the maintainer 9.** Where a finding has parts that went different ways, the mark is the main part's and the row says the rest.

The commits, on `claude/dz-fixes-config`:

| Commit | What |
|---|---|
| `8ff7a52` | The check, the shape, the three configs and their tests |
| `05f4a7e` | The loader, what the site is handed, the bundle test, `docs/dz-config-shape.md` |
| `7673395` | A reference point at zero and zero refused; what LSPC's test holds to itself, named |
| `d78ae5d` | The plan, the contract, the brief, the four head lines, `docs/dz-start-here.md` |
| the commit this file came in | This file, and one more test of Skydive Arizona's links |

Test files are under `tests/`: "Rules" is `dzConfigRules.test.ts`, "Loader" `dzConfigLoader.test.ts`, "Bundle" `dzConfigBundle.test.ts`, "Sdaz" `dzConfigSdaz.test.ts`, "Check" `dzConfig.test.ts`.

## The naive reader's review (36)

| # | Finding | Mark | What was done, or why not |
|---|---|---|---|
| 1.1 | No document is written for a drop zone | fixed | `d78ae5d`: `docs/dz-start-here.md`, "If you run a drop zone", in plain words, honest that nothing is ready. The README and `CLAUDE.md` point to it. A document. |
| 1.2 | What I would get today is nothing, and only a developer's sentence says so | fixed | `d78ae5d`, `05f4a7e`: the start page and the first paragraph of `docs/dz-config-shape.md` both say a build with another drop zone's config is mostly LSPC's page, partly false, and not to be shown. A document. |
| 1.3 | I could not tell whether another drop zone may use this at all | left for the maintainer | Question 1. The start page says it is undecided. |
| 1.4 | There is no starter config; the "blank" one is LSPC's place under a made-up name | left for the maintainer | Question 2. `05f4a7e`: the shape document and the start page now say it is a test stand-in and not a file to copy, and why copying it would be wrong. |
| 1.5 | Running the tool: what I need first is not said | the lookup's (left) | |
| 1.6 | The tool's output does not say which config field each thing fills, and some required fields are not in it | the lookup's (left) | |
| 1.7 | The printed table is readable in outline and not in detail by someone who is not a programmer | the lookup's (left) | |
| 1.8 | With more than one landing area, does the reference point's own area go in the list? | fixed | `8ff7a52` (the field's own line), `05f4a7e` ("What a missing part means"): once a list is given the reference point is only where data is read, so an area on that point is listed too. A document; the behaviour is held by `dzSite.test.ts`, "says the reference point is not a landing area once the config lists landing areas apart from it". |
| 1.9 | How much measuring makes a `reportInterval` | left for the maintainer | Question 3. `8ff7a52`: an interval now has to say from what it was measured and when (Rules, "wants a measured report interval to say how it was measured"), and Skydive Arizona's says "Measured over two days only" in a printable caveat. How much is enough is hers. |
| 1.10 | The `limits` shape cannot hold a policy unlike LSPC's | fixed | `8ff7a52`: a unit (mph or kt), tiers that each say whom they bind, a citation with no address, and a tier id's form said and held. Rules, "takes limits posted in knots, on a sign with no web address, binding students and licensed jumpers by tier", "wants whom a tier binds said once", "holds a tier's id and a sign photo's file name". The reviewer's made-up policy is the first test's config. |
| 1.11 | A dated fact is "the clause a card completes", and the sentence it completes is not shown | left for the maintainer | Question 4. Said in the shape document's "Left for later". |
| 1.12 | The check stops at the first fault and passes the slips a typist makes | fixed | `8ff7a52`: every fault in one run, each with its path. Check, "reports every fault in one run"; Rules, "one broken rule does not hide another". The three slips it named are not faults a check may hold: a positive longitude and a station far from the point are true of real drop zones, and feet cannot be told from metres. The shape document now lists what the check cannot hold. |
| 1.13 | `hazards`, `source` and `page`: three places I had no way to fill | left for the maintainer | Question 5, for hazards with no document and for how an instance is made. `05f4a7e`: what to write as a `source` when you are the source, and that `page.url` is left out until the page is deployed, are in the shape document's rules. |
| 2.1 | Nothing a newcomer opens first points at the work | fixed | `d78ae5d`: a paragraph near the head of `README.md` and of `CLAUDE.md`, and the start page. `.agents/project-profile.md` still says "public ... MIT licensed": another session is editing it and this lane was told to leave it. |
| 2.2 | Status lines that are no longer true | fixed | `d78ae5d`: the plan, the contract, the walk and the handoff each say where things stand, in a dated addition; their text is kept. The line in `docs/open-questions.md` ("left out of this public file") is not this lane's file. |
| 2.3 | The plan's names are not the built names, and the plan is not marked | fixed | `d78ae5d`: one table in the plan's new second section, thirteen rows, each built name read in its file that day. |
| 2.4 | Five numbering schemes with no map between them | fixed | `d78ae5d`: `docs/dz-start-here.md`, "Four documents, four numberings". |
| 2.5 | The brief contradicts itself on round two, and the order of moves is stated two ways | fixed | `d78ae5d`: the brief's last section is retitled and says what it was written before; its head says which lanes are in. The order of the remaining moves is the walk's question 8 on the maintainer's list, and the start page says it is not settled. |
| 2.6 | Who asks first, and who merges | fixed | `d78ae5d`: the contract's "Where it stands" names the three places round one departed from it, each hers to confirm or undo; the start page says which document wins and that every merge waits for her. |
| 2.7 | Settled or provisional: the same values are both | fixed | `8ff7a52`: the mark is on five choices and nothing else. Sdaz, "are marked, each note opening with the brief's words, and nothing she has chosen is". `d78ae5d`: the brief's list carries a dated correction. |
| 2.8 | Figures that differ between documents for the same thing | fixed | `8ff7a52`, `d78ae5d`: one set, from the reference point (KP08 12.7 mi NE, KCGZ 15.0 mi NW, the TAFs 35.0, 50.2 and 59.7 mi, the fifth station KAVQ, grid PSR 174,27, the survey's point 0.44 mi off, twelve storage keys), in the config, its test (Sdaz, "puts each station where it is from the reference point, to a tenth of a mile"), the brief, the plan's table and the head of the survey, the handoff and the walk. Not changed: 423 against 424 site-specific lines (a recount the walk explains); 47 against 48 KCGZ reports (two readings twenty minutes apart); 706 against 705 TAF codes (two dated readings of a live list); KP08's two elevations (both now in a printable caveat; which list to take is already on the open list, as the lookup's item 2 and the config's item 6); USGS's 1,165 ft at LSPC against the app's 1,182 (on lspc-weather's own list). |
| 2.9 | What waits on the maintainer is in six places, and the open list does not hold all of it | fixed | `d78ae5d`: the start page has one table of every place and its count. The open list itself is `docs/open-questions.md`, which this lane may not edit; what the review found missing from it is in this lane's report to the dispatching session. |
| 2.10 | The contract overstates the aircraft research | fixed | `d78ae5d`: a dated correction beside the sentence. `8ff7a52`: the two notes in `sdaz.json` say what the research did and did not open. |
| 2.11 | "First" fault is not quite the order of the list | fixed | `8ff7a52`: `source` is reported before `date`. Rules, "names the source first, then the date, when a fact has neither". `05f4a7e`: the document says the order. |
| 2.12 | A full name where the brief says there is none | left for the maintainer | Question 6. |
| 2.13 | Two documents in the diff are not about this work, and one very long paragraph holds its key decision | left for the maintainer | Question 7. The start page now opens with the decision that paragraph holds. |
| 3.1 | The North Landing Area is drawn with no rule beside it | fixed | `8ff7a52`: each of the three areas carries the words the drop zone's map letters under its name, read on the picture 2026-12-02. Sdaz, "gives every landing area the rules the drop zone's map letters under its name, and no area none". The test that pinned "the others none" is gone. |
| 3.2 | The hazards are five headings with no hazard in them, and two read as where to land | fixed | `8ff7a52`: under each heading, every sentence the document labels "RISK:", seven in all, word for word. Sdaz, "gives each hazard its heading and every sentence the document labels as the risk under it". The shape requires a risk under a heading. |
| 3.3 | Four caveats sit in `note`, which the app never shows | fixed | `8ff7a52`: each is a `caveat` with its source and date. Sdaz, the four tests under "what a jumper needs to know sits where a page can print it". No card prints a link's caveat yet: see "Assumed, left out, deferred". |
| 3.4 | `source` and `caveat` strings that may be printed are written for the developers | fixed | `8ff7a52`: rewritten for a reader, "this page's maintainer" for "the maintainer", the Huey sourced to the event page read 2026-12-02. Sdaz, "names no file of this repository and no developer's word in anything a page may print". |
| 3.5 | `date` is the day read, so a 2014 rule would print with a December 2026 date | fixed | `8ff7a52`: `documentDate` beside each quotation, 2014-01-14, with how it is known in the caveat. Sdaz, "puts each quotation beside its source, its address, the day it was read and the document's own date". Printing both is the work of the move that draws them. |
| 3.6 | The caveat states an inference as observed, and gives an authority the drop zone did not state | fixed | `8ff7a52`: the caveat says what was seen and when (the Experienced Skydivers page linked the file on 2026-12-02, read that day), and gives the authority as this page's own statement about itself: "This page is not the drop zone's: its briefing on the day is the authority." Sdaz, "keeps in a printable caveat that the documents are from 2014 and that the briefing is the authority". The wording is hers to change. |
| 3.7 | "No wind limit" is stated more firmly in the notes than the lookup supports | fixed | `8ff7a52`: `limits.noneFound` says where was looked, when, and where was not; `limits.nonePosted` now needs the drop zone's own quoted words. Rules, "refuses "none posted" on the word of a search" and "refuses a search that does not say where it looked, or where it did not"; Sdaz, "says where the search looked, when, and where nobody looked". `d78ae5d`: the handoff and the research note say so at their head. |
| 3.8 | The restricted area's pin was matched by eye | fixed | `8ff7a52`: each pin carries a printable caveat that it was measured on an image and matched to the map by eye; the test holds each name to its own coordinates and its side of the reference point (North NW, South SSW, Tunnel E), which is where the map read on 2026-12-02 puts each. Sdaz, "holds each landing area's name to its own coordinates". It is still a match by eye. |
| 3.9 | The jump-run picture would be centred on a point that is no landing area, at a drop zone that says not to self-spot | left for the maintainer | Question 8. `8ff7a52`: the config now carries, in `jumping.caveat`, that the drop zone posts its own jump run, for whichever card comes to print it. |
| 3.10 | The station's values are stated more firmly than they were measured | fixed | `8ff7a52`: the interval's caveat, the two elevations in a caveat, and the station held to a tenth of a mile where the test allowed a mile. Sdaz, "holds each station's elevation and each product code", "puts each station where it is". |

## The adversarial review (20)

| # | Finding | Mark | What was done, or why not |
|---|---|---|---|
| 1 | SDAZ's config marks one landing area as restricted and leaves out the rule its source puts on another | fixed | As naive 3.1. |
| 2 | The choices the brief calls "not the maintainer's decision" are not on the open list | fixed | By the dispatching session, before this lane, in `docs/open-questions.md` (the paragraph "Provisional choices built into `sdaz.json`", at `36dbc6d`), which this lane may not edit. This lane added the start page's table of every place a question waits. A document. |
| 3 | The lookup reads an empty TAF answer as "no TAF" and drops the nearest TAF without a word | the lookup's (left) | |
| 4 | The validator accepts and silently drops keys it says it refuses | fixed | `8ff7a52`: own keys only. Rules, "refuses a name every object inherits" (five names, at two depths) and "refuses "__proto__" as a file would hold it". |
| 5 | Most of the validator's rules have no test: 12 of 18 mutations of it pass the suite | fixed | `8ff7a52`, `05f4a7e`: `tests/dzConfigRules.test.ts`, a refusing case a rule. All twelve are now caught, each by the case named under "Proven by breaking it" below. |
| 6 | The validator lets through configs that would build a wrong or broken page | fixed | `8ff7a52`, `7673395`. Now refused, each with a case in Rules: an identifier or an IEM network not in its form; the reporting station missing from the nearby list; anything listed twice (eleven lists); the nearby network or the station's own entry differing from its IEM feed; an NWS feed id that is not the station's; an object with none of its own fields; a point at 0, 0; an elevation off the planet; a hop-and-pop above the usual exit; `https:foo` and an address with a password; a quotation over 400 characters; a sign photo's name with a folder in it; a caveat or a source's address with no source; a date that has not come (through the loader). Not refused, on purpose: a station, landing area or radar far from the point, and a positive longitude (a real drop zone has each). A borrowed comparison with its station retyped cannot be told from a real run, and the comment and the document now say so. Left: question 10 (an exit of 1e7 ft, an airspeed of 9,999 kt, an interval of 1e6 minutes, and a date of year 0) and question 11 (stations in more than one IEM network). Knots: fixed, as naive 1.10. |
| 7 | Nothing holds SDAZ's quotations, pins or caveats to anything | fixed | `8ff7a52`: each quotation word for word, each name to its coordinates, each caveat to a printable field, each elevation to its figure. The five changes the review made are each caught (below). The assertion that could not fail is gone. |
| 8 | With IEM's network unread, the "nearest 5" list omits the nearest station and the section does not say so; a test pins this | the lookup's (left) | |
| 9 | Six of fifteen mutations of the lookup pass its tests, two of them on the "failed is not absent" line | the lookup's (left) | |
| 10 | What the page may print states more than the sources do, because the qualifiers are in notes the build strips | fixed | As naive 3.3 and 3.4. Bundle, "holds no word that marks a choice as waiting on the maintainer". |
| 11 | Reading the config ships the whole validator and its field descriptions, and a source that cites a private document | fixed | `05f4a7e`: what the site is handed is in `src/config/dz/published.ts`, which imports nothing of the check, and `tests/dzConfigBundle.test.ts` builds the site for each config and reads the script. Bundle, "holds none of the config's check", "holds none of the file's notes", "names no file of this repository for Skydive Arizona or the sample". `8ff7a52`: no printable field of `sdaz.json` names a file. |
| 12 | Links the sandbox could not open carry no word that they were not opened | fixed | `8ff7a52` and the commit this file came in: every one of the ten links has a note that opens "Opened" or "Not opened", with the day. Sdaz, "says of every link whether it was opened, in a note beside it". The five `www.skydiveaz.com` links were opened 2026-12-02 (each 200). |
| 13 | The brief says nothing else in the contract changes, and dispatches a lane on the contract's first non-goal | fixed | `d78ae5d`: a dated section in the contract, and a line in the brief, say so. Whether the lookup stays is already on the maintainer's list. |
| 14 | The equality test's "held" includes values held to a literal typed in the test, not to the app | fixed | `7673395`: the five are named in the header of `tests/dzConfigLspc.test.ts` as held to that file; `05f4a7e`: the shape document says the same. A document. |
| 15 | Comments and a document describe behaviour the code does not have | fixed | `05f4a7e`: the loader's header and the document now say that Vitest defines the constant. `8ff7a52`: the altitude's comment says a source is carried where on record and not required; "absent has one spelling" is now true, since an empty object is refused (Rules, "a part with nothing in it"). |
| 16 | Three assertions that cannot do their job | fixed | `8ff7a52`: the pattern is grouped, and fails when the file's name is dropped from the message (below, `json-file-name`); the Sdaz assertion is replaced by the quotations word for word. `05f4a7e`: the field-list test reads the committed table. |
| 17 | Figures that disagree between documents, and one false statement | fixed | `05f4a7e`: twelve keys in five files. `8ff7a52`, `d78ae5d`: 0.44 mi in the test's comment and at the walk's head; the survey's "same grid cell" corrected at its head. The fourth, in `docs/dz-setup-lookup.md`, is the lookup's and left. |
| 18 | House rules in the added documents | left for the maintainer | Question 9. No em dash is added by this lane (a count of the bytes on each commit's added lines: 0). |
| 19 | The lookup asks whatever address an answer names | the lookup's (left) | |
| 20 | `DZ_CONFIG` takes any path, and the not-JSON error prints the file's opening | fixed | `05f4a7e`: the message gives the line and column and none of the file's text. Loader, "is named, and none of its text is printed". That the variable takes any path is not a fault: a config kept outside the repository is a use the document gives. |

## The bug hunt (33)

C and P are the review's own numbers for what it confirmed by a run and what it found plausible. N1 to N14 are its fourteen nits, which have no titles: each is given by its opening words.

| # | Finding | Mark | What was done, or why not |
|---|---|---|---|
| C1 | Outside the lower 48, every NWS TAF is missed and the table says there is none | the lookup's (left) | |
| C2 | A station whose code is shared with another TAF station is read as having no TAF, depending on which was issued last | the lookup's (left) | The review's aside, that the app's own TAF request asks the same way (`src/api/nws.ts`) and a config cannot tell two stations under one code apart, is not this lane's file either: it is in the report to the dispatching session. |
| C3 | A build or a test run started from another folder fails before it starts | fixed | `05f4a7e`: the path is worked from where the module is. Loader, "does not move with the working folder". Run again from another folder on 2026-12-02: `vitest run --root <repo>` passed 54 tests and `vite build <repo>` exited 0. |
| C4 | USGS's resolution is printed as metres where the service gives it in degrees | the lookup's (left) | |
| C5 | A config saved with a byte-order mark, or as UTF-16, is refused as "not JSON" | fixed | `05f4a7e`. Loader, "reads a UTF-8 file with a byte-order mark at its head" and "refuses a UTF-16 file and says that is what it is" (four forms). Made on files written here, as the review's were; not on a Windows machine. |
| C6 | On a CRLF checkout the field-list test fails and the writer leaves mixed line ends | fixed | `05f4a7e`: the list is written with the document's own line end. `dzConfigShapeDoc.test.ts`, "is the same list on a checkout with Windows line ends". Simulated on the text. The repository still has no `.gitattributes`. |
| C7 | `--out` in a folder that does not exist: the run is thrown away after every request, with the exit status of a source failing | the lookup's (left) | |
| C8 | An empty `--lat` or `--lon` is taken as 0, and a state given as a word is dropped while the table says none was given | the lookup's (left) | In a config, a point at 0, 0 is now refused (`7673395`). |
| C9 | A key named like something every object inherits passes the "no unknown keys" check | fixed | As adversarial 4. |
| C10 | An address check that passes `https:foo`, and a relay address with the trailing slash its own field forbids | fixed | `8ff7a52`. Rules, "refuses a link that is not an https address with a host" (seven forms, on a link and on the relay) and "refuses a relay address that ends in a slash". |
| C11 | A USGS answer whose value is empty is read as sea level | the lookup's (left) | |
| C12 | A test whose pattern cannot fail on the thing its title names | fixed | As adversarial 16. |
| C13 | Under Vitest the config is not read from the file, which the header and the document say it is | fixed | `05f4a7e`: both texts corrected, and `DZ` frozen by either route. Loader, "is frozen all the way down". |
| C14 | Importing `DZ` puts the whole validator and its field descriptions into the site's script | fixed | As adversarial 11. |
| P1 | A station IEM does not carry gets a cadence that is the API's, not the station's | the lookup's (left) | |
| P2 | Editing the config while the dev server or a test watch is running changes nothing until restart | fixed | `05f4a7e`: `src/config/dz/devWatch.ts` restarts the dev server. Loader, "watches that one file and restarts when it changes". Seen with a running server on 2026-12-02: the served constant went from one name to the other after an edit. A running test watch is not covered, and the document says to restart it. |
| P3 | The time-zone check runs in the build's runtime, not the reader's | fixed | `8ff7a52`: a region's name in the list's own spelling. Rules, "refuses a time zone that is not a region's name" (four) and "refuses a time zone in another letter case". |
| P4 | Rules the field descriptions state and the check does not hold | fixed | `8ff7a52`: six of the seven, each with a case in Rules (the comparison's days, a student size off the chart, the reporting station missing from nearby, a hop-and-pop above the usual exit, two landing areas with one name, a research page twice). Not added: a tier's gust ceiling below its wind limit. A config transcribes a posted sign, and the check does not correct one. |
| P5 | `process.exit` straight after `console.log` on a Windows terminal | the lookup's (left) | |
| N1 | `scripts/liveFetch.ts`: the `[retry]` line goes to stdout | the lookup's (left) | The file is shared with the live checks; the finding is about the lookup's piped output. |
| N2 | When the point lookup answers without `observationStations`, the line still says "the point lookup, which did not answer" | the lookup's (left) | |
| N3 | Silent hours that wrap midnight print as two ranges | the lookup's (left) | |
| N4 | A pin on the reference point prints `0 ft N` | the lookup's (left) | |
| N5 | A longitude typed east-positive gets `HTTP 404` and "Call failed" with no hint at the sign; the same value passes the config check | not a fault | For the config check: a drop zone east of Greenwich has a positive longitude, and the check holds a point to no country. Rules, "refuses a reference point at zero and zero, and no other point", holds that it stays so. The hint in the tool is the lookup's. |
| N6 | A name ending in a zero-width space, or holding a line break, is accepted | fixed | `8ff7a52`. Rules, "refuses a string with a space at one end, a line break or a character that cannot be seen". |
| N7 | `0000-01-01` and `2099-12-31` are accepted as the day a fact was said | fixed | `8ff7a52`, `05f4a7e`: a day that has not come anywhere is refused where the caller says what day it is, which the loader does. Rules, "a date against the calendar"; Loader, "refuses a day that has not come anywhere". No earliest day is held: any would be the check's own figure (question 10). |
| N8 | `reporting.id` in lower case is accepted | fixed | `8ff7a52`. Rules, "holds an identifier to capitals and digits" (twelve fields). |
| N9 | `DZ_CONFIG=sdaz.json` is looked for at the repository root, and `UPPER.JSON` becomes `src/config/dz/UPPER.JSON.json` | fixed | `05f4a7e`: a `.JSON` ending in capitals is a path, as `.json` is. Loader, "takes a ".JSON" ending in capitals as a path". A bare `sdaz.json` at the root is as documented, and the message says how a config is chosen. |
| N10 | "needs Node 22.3 or later" is also what a browser would be told | fixed | `05f4a7e`: the message says Node 20.16, or 22.3 or later, and that a built site holds its config already. No test: that branch runs only where there is no Node. |
| N11 | The document says a config at fault stops the build "with one line"; it is the line and a ten-frame stack | fixed | `05f4a7e`: the document shows the message and says Node's stack follows it. A document. |
| N12 | `tests/dzSetup.test.ts`: the comment says the API "has never heard of" KMZJ | the lookup's (left) | |
| N13 | `scripts/dzSetupLookup.ts`: `readAt` is taken before the request | the lookup's (left) | |
| N14 | IEM answers 200 with no stations for a network it does not have | the lookup's (left) | |

## Left for the maintainer

Each is a question a fix could not settle. The first nine are the nine rows marked so above.

1. **May another drop zone use this, and may a business?** (naive 1.3) Three statements stand side by side: `LICENSE` is lspc-weather's MIT text; `docs/licence-notice-draft.md`, not in force, says everything added here is licensed to nobody; and the plan leaves open whether a commercial drop zone falls outside Open-Meteo's free terms, with no other source for the winds. Which governs this repository now, may another drop zone run a copy, and may a drop zone that is a business show these winds?
2. **What is "blank"?** (naive 1.4; on the open list as the config's item 1) Keep `blank.json` as a minimal config at LSPC's own point, so the cards can be rendered on the fixtures that exist, or make blank mean "no place set" and have the app show an unconfigured state? And should a starter file for a new drop zone exist before the template does?
3. **How much measuring makes a report interval?** (naive 1.9) The plan asks for thirty days and leaves the interval out when "the share is low", with no figure for low; the lookup counts two days; Skydive Arizona's 20 minutes is from two. Over how long must a station's reports be counted, and what share of the gaps must agree, before a config may carry the figure the "reports overdue" line rests on?
4. **Should a dated fact carry its sense as a word the code can read?** (naive 1.11) A fact's `claim` is free text ("no student rig at LSPC carries a round reserve"), and the sentence the code adds after it ("so it binds no student here") assumes which way it reads. A claim written the other way round passes the check, and the page would then say the opposite of the fact. Should the fact also hold its answer as a fixed word (for the round reserve, "none" or "some"), and what should the card print when the answer is "some", given that the app models no canopy type?
5. **May hazards with no document behind them be entered, and how is an instance made?** (naive 1.13) `hazards.url` is required, because this page's rule is a short quotation with its link. A drop zone's own operator may have hazards that are briefed and written nowhere. May they enter them as their own statement, attributed and dated, with no link? And is a new drop zone's instance a template copy, a fork, or a thin repository that pulls this one (the plan's decision 12)?
6. **Your name in two files.** (naive 2.12) `docs/licence-notice-draft.md` carries your full name in the proposed copyright line, and the note pasted into `docs/sdaz-handoff-2026-12-01.md` uses your first name six times. The brief says the name appears only in the credit line the contract gives. Keep both as they are (a copyright line needs a name, and a pasted note is kept whole), or change them?
7. **Two documents that are not about this work, and one very long list.** (naive 2.13) `docs/lspc-weather-pr-edit-history-to-delete.md` is a to-do about another repository's pull requests: delete it here, or keep it? `docs/open-questions.md` is about 32,700 words where `CLAUDE.md` records a cut to 15,000, and the decision that this copy is private sits inside one paragraph of about 3,650 words. Condense it?
8. **What does the Drift card say at a drop zone that posts its own jump run, and whose reference point is no landing area?** (naive 3.9; the walk's question 6) Skydive Arizona's Aircraft Policies page tells jumpers to read the jump run off its Daily Conditions board and not to self-spot. The config now carries that fact. The card's bearing box, its picture centred on a point nobody lands at, and its worked ground speed would each sit beside it.
9. **The pasted note and the copied hours and prices.** (adversarial 18) The note pasted into the handoff is wrapped a sentence a line where this repository keeps a paragraph on one line: reflow it, or keep it as pasted? The survey and that note copy the saloon's hours and the gear shop's rental prices, which the same documents say are reached by a link and never copied: cut them to a link and a date, or keep them as the record of what you sent?

Further questions this pass raised, from the parts of a finding it could not settle:

10. **Should the check hold ceilings of its own?** (adversarial 6, bugs N7) An exit of 10,000,000 ft, an airspeed of 9,999 kt, a report interval of 1,000,000 minutes and a date in the year 0 all pass, because any ceiling or earliest day would be a figure of the check's own choosing, which the config's rule on bounds rules out. Is a plainly absurd figure worth a figure of the check's own?
11. **Nearby stations in more than one IEM network.** (adversarial 6) The Nearby METARs card reads every station from one network in one request, and the shape follows it. A drop zone near a state line has neighbours in two. Change the card and the shape, or leave it?
12. **A link that is not https.** The brief asks the check to hold a link to `https://`, and it does. A drop zone whose own site answers only on `http://` could then not list it. Keep the rule?
13. **400 characters for a quotation.** The figure that makes "short" something a check can hold is this lane's choice (the longest in Skydive Arizona's config is 306). Keep it, change it, or drop it?
14. **A landing area with no rule beside one that has them, and the swoop pond.** (the walk's question 4, the handoff's deferred item 4) Skydive Arizona's three pins each carry their rules now. What a page prints for an area whose source gives none is not settled, and the map's line for the swoop pond is not carried because the pond has no pin.
15. **The caveat's last sentence.** "This page is not the drop zone's: its briefing on the day is the authority" is on each quotation at the dispatching session's word. It is the page speaking about itself, not Skydive Arizona's statement. Is that the wording you want printed?

## The naive review's ten closing questions

They are not counted among its 36 findings. Where each is answered now: 1 and 8, not answered, questions 1 and 5 above; 2, 3 and 4, there is no file to copy and no command, said on the start page, and which tool output fills which field is the lookup's; 5, `docs/dz-values-move-2026-12-02.md` for what has moved, and nothing yet for the rest; 6, the shape document's rules ("`date` is the day a thing was said or read, on the writer's own calendar"); 7, a citation with no address, in the shape; 9, the start page; 10, nobody at Skydive Arizona has been asked anything, and the config says so in the note beside `limits.noneFound`.

## Tests changed, and why

No existing test was weakened. Each existing test that was changed:

| Test file | What changed | Why |
|---|---|---|
| `tests/dzConfig.test.ts` | "stops at the first fault in the order of the shape, not the last" became "reports every fault in one run, in the order of the shape, each with its path" | The rule itself changed, at the brief's word: three faults in, three paths out, and the message's own form held. |
| | The made-up "none posted" in "refuses posted tiers beside a statement that none are posted" gained a `quote` | `nonePosted` now needs the drop zone's words. The assertions are the same. |
| | "refuses a comparison run against another station" reads the two comparison faults out of all the faults | Renaming the station now breaks other rules in the same run. The test holds both comparisons, where it held the first. |
| | The not-JSON pattern is grouped, and the manifest's message is held to the count line and two of its faults | The pattern was "A or B" and could not fail on a missing file name (bugs C12); a manifest now has many faults, not one. |
| | The file's header | It said nothing in the app reads a config. |
| `tests/dzConfigLspc.test.ts` | The tiers are compared through `unit` and the renamed fields `wind` and `gust` | The shape holds a figure as posted with the unit said once. The same figures are held to `WAIVER_TIERS`, and `unit` is held to "mph". |
| | The header names five values held to the test file | Adversarial 14. A comment. |
| `tests/dzConfigSdaz.test.ts` | Rewritten from "values against the survey" down; the block that holds the config clean of LSPC's values is as it was | Must-fix 7 of the brief. Distances to a tenth of a mile from the reference point, where they were to half a mile from the survey's; each area's exact coordinates and side, where it was a band of distance; each quotation word for word, where it was a count of five and an assertion that could not fail; five provisional marks by path, where it was eight including four the maintainer had chosen; "the others none" gone. |
| `tests/dzSite.test.ts` | Three made-up configs: the station's id set to match its NWS feed's, a report interval given its source and date, the reporting station added to a nearby list | Each made-up config broke a new rule of the check. What each test asserts of `siteFrom` and `nearbyStationsFrom` is unchanged, the last with one more station in the expected list. |
| `tests/dzConfigShapeDoc.test.ts` | The table's length is no longer compared with the rows it was made from; the committed table's paths are compared with the shape's | Adversarial 16. |

New: `tests/dzConfigRules.test.ts` (90 tests), `tests/dzConfigLoader.test.ts` (20), `tests/dzConfigBundle.test.ts` (12), and the CRLF case in the field-list test.

## Proven by breaking it

Each rule's test was proven by taking the rule out, running the tests named, wanting a failure, and putting the file back from a copy taken before the change (never `git checkout`). One change at a time, 117 changes, by a script kept outside the repository; all 117 were caught and none passed. The last run was against the code as committed. The change, and the first test that failed:

| Rule taken out | From | First test that failed |
|---|---|---|
| `own-keys` | `shape.ts` | refuses a name every object inherits: constructor |
| `whole-number` | `shape.ts` | refuses a fraction where a whole number belongs |
| `lower-bound` | `shape.ts` | refuses a figure below what its kind can be |
| `upper-bound` | `shape.ts` | refuses a coordinate, a time zone or an address that cannot be one |
| `finite` | `shape.ts` | refuses a number that is not a finite one |
| `space-at-end` | `shape.ts` | refuses a string with a space at one end, a line break or a character that cannot be seen |
| `empty-string` | `shape.ts` | refuses an empty string and an empty list: an absent part is left out, in one spelling |
| `unprintable` | `shape.ts` | refuses a string with a space at one end, a line break or a character that cannot be seen |
| `one-of` | `shape.ts` | refuses a word that is not one of the field’s own, at stations.reporting.feeds[0].feed |
| `link-any-scheme` | `shape.ts` | refuses a link that is not an https address with a host: javascript:alert(1) (a script, not an address) |
| `link-string-form` | `shape.ts` | refuses a link that is not an https address with a host: https:foo (no slashes: the URL parser repairs it, a link does not) |
| `link-http` | `shape.ts` | refuses a link that is not an https address with a host: http://skydivelspc.com/ (http: the page is served over https and a config is held to it) 10 |
| `link-credentials` | `shape.ts` | refuses an address with a sign-in in it, and takes a plain https one |
| `provenance-url` | `shape.ts` | holds a source’s own address to the same form as any other link |
| `station-id-form` | `shape.ts` | holds an identifier to capitals and digits, since it goes into a feed’s address: stations.reporting.id |
| `iem-network-form` | `shape.ts` | holds an IEM network to its form |
| `tier-id-form` | `shape.ts` | holds a tier’s id and a sign photo’s file name to forms that are safe where they are used |
| `file-name-form` | `shape.ts` | holds a tier’s id and a sign photo’s file name to forms that are safe where they are used |
| `quote-cap` | `shape.ts` | refuses a quotation longer than a short one, and takes one at the limit |
| `date-real-day` | `shape.ts` | names a malformed date: '11/24/2026' ('not year first') |
| `date-future` | `shape.ts` | refuses a day that has not come, where the caller says what day it is |
| `zone-unknown` | `shape.ts` | reports every fault in one run, in the order of the shape, each with its path |
| `zone-region-form` | `shape.ts` | refuses a time zone that is not a region’s name, though this runtime knows it: EST |
| `zone-letter-case` | `shape.ts` | refuses a time zone in another letter case, naming the right one, and takes the list’s own spellings |
| `exactly` | `shape.ts` | refuses a config written to another version of the shape, or no config at all |
| `empty-list` | `shape.ts` | refuses an empty string and an empty list: an absent part is left out, in one spelling |
| `unique` | `shape.ts` | wants a feed for the reporting station, each once, and a network for IEM alone |
| `pair-length` | `shape.ts` | refuses a pair that is not two numbers |
| `unknown-key` | `shape.ts` | refuses a field the shape does not have, so a misspelt optional field is not dropped in silence |
| `missing-required` | `shape.ts` | names a required field that is missing |
| `empty-object` | `shape.ts` | refuses limits as an empty object, a second spelling of "left out" |
| `source-first` | `shape.ts` | names the source first, then the date, when a fact has neither |
| `source-date-pair` | `shape.ts` | refuses a fact about the place with no source or no date beside it |
| `caveat-needs-source` | `shape.ts` | refuses a caveat, or a source’s address, with nobody named as saying it |
| `every-fault` | `shape.ts` | reports every fault in one run, in the order of the shape, each with its path |
| `rule-not-on-malformed` | `shape.ts` | is exactly the required fields of the shape: taking any one away fails the check |
| `rule-fault-silences-rules-above` | `shape.ts` | refuses a comparison run against another station: figures are never borrowed |
| `elevation-bounds` | `shape.ts` | refuses a figure above what its kind can be, an elevation off the planet among them |
| `iem-needs-network` | `shape.ts` | wants a feed for the reporting station, each once, and a network for IEM alone |
| `nws-no-network` | `shape.ts` | wants a feed for the reporting station, each once, and a network for IEM alone |
| `zero-zero` | `shape.ts` | refuses a reference point at zero and zero, and no other point |
| `nws-feed-id` | `shape.ts` | holds the NWS feed’s id to the station’s own |
| `interval-sourced` | `shape.ts` | wants a measured report interval to say how it was measured |
| `reporting-in-nearby` | `shape.ts` | wants the reporting station among the nearby ones |
| `nearby-network` | `shape.ts` | holds the nearby stations’ one network, and the reporting station’s entry among them, to its own IEM feed |
| `nearby-iem-id` | `shape.ts` | holds the nearby stations’ one network, and the reporting station’s entry among them, to its own IEM feed |
| `landing-names` | `shape.ts` | wants each landing area named once there is more than one |
| `exits-under-highest` | `shape.ts` | holds hopAndPop to the highest exit |
| `exits-under-highest-all` | `shape.ts` | refuses an exit altitude above the highest one |
| `hop-and-pop-under-usual` | `shape.ts` | holds a hop-and-pop to the usual exit, and takes the two equal |
| `high-kt` | `shape.ts` | refuses an airspeed range whose high end is below its low end |
| `limits-one-of-three` | `shape.ts` | refuses posted tiers beside a statement that none are posted, and a tier id used twice |
| `none-posted-needs-words` | `shape.ts` | refuses "none posted" on the word of a search: it wants the drop zone’s words |
| `none-found-searched` | `shape.ts` | refuses a search that does not say where it looked, or where it did not |
| `none-found-not-searched` | `shape.ts` | refuses a search that does not say where it looked, or where it did not |
| `binds-twice` | `shape.ts` | wants whom a tier binds said once: on the policy, or on every tier |
| `binds-nowhere` | `shape.ts` | wants whom a tier binds said once: on the policy, or on every tier |
| `sizes-on-chart` | `shape.ts` | holds each student canopy size to a row of the chart |
| `comparison-days` | `shape.ts` | refuses a comparison whose last day is before its first |
| `relay-slash` | `shape.ts` | refuses a relay address that ends in a slash |
| `comparison-second-key` | `shape.ts` | refuses a comparison run against another station: figures are never borrowed |
| `comparison-first-key` | `shape.ts` | refuses a comparison run against another station: figures are never borrowed |
| `comparison-station` | `shape.ts` | refuses a comparison run against another station: figures are never borrowed |
| `unique-landing-areas` | `shape.ts` | is refused at the second: site.landingAreas[1].name |
| `unique-feeds` | `shape.ts` | wants a feed for the reporting station, each once, and a network for IEM alone |
| `unique-nearby` | `shape.ts` | is refused at the second: stations.nearby.stations[3].id |
| `unique-taf` | `shape.ts` | is refused at the second: stations.taf.stations[2].id |
| `unique-aircraft` | `shape.ts` | is refused at the second: jumping.aircraft[1].type |
| `unique-tiers` | `shape.ts` | refuses posted tiers beside a statement that none are posted, and a tier id used twice |
| `unique-hazard-headings` | `shape.ts` | is refused for a hazards heading too |
| `unique-links` | `shape.ts` | is refused at the second: links[4].url |
| `unique-chart-rows` | `shape.ts` | is refused at the second: extras.canopy.chart.rows[1].areaSqFt |
| `unique-student-sizes` | `shape.ts` | is refused at the second: extras.canopy.studentSizes.sqFt[1] |
| `unique-research-pages` | `shape.ts` | is refused at the second: extras.researchPages[3] |
| `root-from-working-folder` | `index.ts` | does not move with the working folder: a run started from elsewhere reads the same files |
| `byte-order-mark` | `index.ts` | reads a UTF-8 file with a byte-order mark at its head |
| `utf16` | `index.ts` | refuses a UTF-16 file and says that is what it is: low byte first, with its mark |
| `utf16-no-mark` | `index.ts` | refuses a UTF-16 file and says that is what it is: low byte first, with no mark |
| `json-excerpt` | `index.ts` | is named, and none of its text is printed |
| `json-file-name` | `index.ts` | is named, and none of its text is printed |
| `json-where` | `index.ts` | says the line and column, and what the parser expected there, where the parser knows |
| `today-passed` | `index.ts` | refuses a day that has not come anywhere |
| `dz-frozen` | `index.ts` | is frozen all the way down, so no reader of it can change the drop zone for the next |
| `json-ending-case` | `index.ts` | takes a ".JSON" ending in capitals as a path, as it takes ".json" |
| `published-frozen` | `published.ts` | is handed to a build without its notes, frozen, and leaves the file as read alone |
| `published-notes` | `published.ts` | is handed to a build without its notes, frozen, and leaves the file as read alone |
| `watch-any-file` | `devWatch.ts` | watches that one file and restarts when it changes, and for no other file |
| `watch-no-restart` | `devWatch.ts` | watches that one file and restarts when it changes, and for no other file |
| `watch-not-added` | `devWatch.ts` | watches that one file and restarts when it changes, and for no other file |
| `watch-slashes` | `devWatch.ts` | knows the file by either kind of slash, as a Windows watcher reports it |
| `field-list-line-ends` | `shapeDoc.ts` | is the same list on a checkout with Windows line ends, which the writer keeps |
| `bundle-check-kept-out` | `vite.config.ts` | lspc: holds none of the config’s check |
| `sdaz-heading-reworded` | `sdaz.json` | gives each hazard its heading and every sentence the document labels as the risk under it |
| `sdaz-tunnel-reworded` | `sdaz.json` | gives every landing area the rules the drop zone's map letters under its name, and no area none |
| `sdaz-names-swapped` | `sdaz.json` | holds each landing area's name to its own coordinates, and to its side of the reference point |
| `sdaz-caveat-removed` | `sdaz.json` | keeps in a printable caveat that the documents are from 2014 and that the briefing is the authority |
| `sdaz-station-elevation` | `sdaz.json` | holds each station's elevation and each product code |
| `sdaz-field-elevation` | `sdaz.json` | has the reference point the maintainer settled, at USGS's elevation, as the middle of the three areas |
| `sdaz-risk-reworded` | `sdaz.json` | gives each hazard its heading and every sentence the document labels as the risk under it |
| `sdaz-risk-dropped` | `sdaz.json` | gives each hazard its heading and every sentence the document labels as the risk under it |
| `sdaz-north-rule-dropped` | `sdaz.json` | gives every landing area the rules the drop zone's map letters under its name, and no area none |
| `sdaz-south-rules-dropped` | `sdaz.json` | gives every landing area the rules the drop zone's map letters under its name, and no area none |
| `sdaz-provisional-on-her-choice` | `sdaz.json` | are marked, each note opening with the brief's words, and nothing she has chosen is |
| `sdaz-provisional-mark-lost` | `sdaz.json` | are marked, each note opening with the brief's words, and nothing she has chosen is |
| `sdaz-special-events-to-note` | `sdaz.json` | says which aircraft are for special events, and which is named for one event only |
| `sdaz-jump-run-to-note` | `sdaz.json` | says the drop zone posts its own jump run |
| `sdaz-waiver-caveat-lost` | `sdaz.json` | says the waiver link was not opened |
| `sdaz-feed-caveat-lost` | `sdaz.json` | says what one feed has served for the reporting station, and over how long its interval was measured |
| `sdaz-source-names-a-file` | `sdaz.json` | names no file of this repository and no developer's word in anything a page may print |
| `sdaz-source-the-maintainer` | `sdaz.json` | names no file of this repository and no developer's word in anything a page may print |
| `sdaz-searched-vague` | `sdaz.json` | says where the search looked, when, and where nobody looked |
| `sdaz-not-searched-lost` | `sdaz.json` | says where the search looked, when, and where nobody looked |
| `sdaz-document-date-lost` | `sdaz.json` | puts each quotation beside its source, its address, the day it was read and the document's own date |
| `sdaz-link-note-lost` | `sdaz.json` | says of every link whether it was opened, in a note beside it |
| `sdaz-product-code` | `sdaz.json` | holds each station's elevation and each product code |
| `sdaz-station-moved` | `sdaz.json` | puts each station where it is from the reference point, to a tenth of a mile |
| `sdaz-pin-moved` | `sdaz.json` | has the reference point the maintainer settled, at USGS's elevation, as the middle of the three areas |

The adversarial review's twelve that passed before are in that list as: `lower-bound`, `whole-number`, `space-at-end`, `finite`, `one-of`, `link-any-scheme`, `provenance-url`, `exits-under-highest`, `high-kt`, `pair-length`, `comparison-second-key` and `json-file-name`. Its five changes to `sdaz.json` are `sdaz-heading-reworded`, `sdaz-tunnel-reworded`, `sdaz-names-swapped`, `sdaz-caveat-removed` and `sdaz-station-elevation`.

## Read at the source on 2026-12-02

Skydive Arizona's facts in `sdaz.json` are quoted, not paraphrased, from what was read that day by plain curl (each answered 200):

- **The canopy-flight policy** (`canopy-flight-policies.pdf`, 4 pages). Page 1 was rendered and its picture read: the "Landing Area Rules" map letters, in capitals, NORTH: "100 jumps required", "landings east/west only", "no turns over 180 degrees"; SOUTH: "landings north/south only", "no turns over 90 degrees"; TUNNEL: "often reserved for military training, do not land here without approval from the safety officer"; SWOOP POND: "North Landing Area rules apply unless approved by the safety officer". The first three are in the config; the pond's is not, since the pond has no pin.
- **Known Landing Hazards** (`known-landing-hazards.pdf`, 4 pages), its text. Five headings and seven paragraphs labelled "RISK:": one under the first heading, two under the second and the third, one under the fourth and the fifth. Three of the seven are two sentences. A script set each quoted risk against the text and found each under its own heading.
- **Both files' own date** is 2014-01-14, from their metadata; neither prints a date.
- **The Experienced Skydivers page** links both files. **Aircraft Policies** names the Twin Otters and Skyvans, the DC-3 and Beech-18 for special events, and the Daily Conditions board for the jump run. **The tandem page** gives 13,000 feet as above ground level. **The Christmas Boogie page** names the Huey. The facilities, saloon, gear store and events pages and the menu's file each answered.
- **api.weather.gov:** KP08 is "Coolidge Municipal Airport" at 479.8 m and is not among the 28 stations of the reference point's grid cell, PSR 174,27; its latest report, of 02:00Z, came with a decoded wind speed.

## Assumed, left out, deferred

- **Not touched, as told:** the setup lookup's five files and its document, `.agents/project-profile.md`, `LICENSE`, `.github/`, `docs/open-questions.md`, `relay/`, `public/`, `index.html`, and the three review files.
- **No card was changed.** A link's caveat, a landing area's rules, a hazard's risks, a quotation's document date, a policy's unit and a tier's own `binds` are in the config and nothing prints or reads them yet. Skydive Arizona's waiver link is therefore still listed with no word on the page that it was not opened.
- **The hazards' second and third headings have two risks each by the document's order.** The second risk under the second heading follows a page break with no heading of its own; it is taken as that heading's, since no other comes between.
- **Lower case for the map's capitals.** The map letters its rules in capitals; the config holds them in lower case, as the brief gives them, and each `source` says the map letters them in capitals.
- **"Read in full" is the earlier search's word.** `limits.noneFound.searched` repeats the wind-limits note's own account of what it read (55 addresses, three read in full). This lane did not repeat that search.
- **Three links were not opened by this lane,** and a fourth not again: the load calls, AXIS Flight School and its PDF are on hosts the brief did not allow, and axis.tools was opened by an earlier pass only. Each note says so.
- **The two figures in the elevation's comment** (the Dead Sea's shore and Everest) are from memory, and the comment says so. The bounds are set wide of both.
- **A `.gitattributes` was not added.** The maintainer's rules ask for one in every repository; this copy takes lspc-weather's changes, and adding one here and renormalizing would touch every file of a merge. The field list no longer depends on it.
- **A running test watch does not notice a config edit.** Only the dev server was given a watcher; Vitest's own restart was not tried.
- **Not run on Windows.** The byte-order mark, UTF-16 and CRLF cases were made on files written on Linux.
- **`npm test` with `DZ_CONFIG=sdaz`** was not run. Since the first move, `tests/dzConfigLspc.test.ts` holds the app's constants to LSPC's values by design, so that run fails there whatever this lane did.
- **The bundle test builds the site three times** inside `npm test` (about a second in all, into a folder under `.vite/` that it removes).
- **For the dispatching session's open list,** which this lane may not edit: questions 10 to 15 above; the items the naive review's 2.9 found missing from it (USGS's terms unread and its datum unprinted; a state with no station in the NWS list being missed without `--states`; the per-landing-area elevations; the relay's station file); the bug hunt's aside under C2 on the app's own TAF request; and that the profile still calls this repository public and MIT.
