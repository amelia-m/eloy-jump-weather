# Lane D, naive reader: the place, the stations and the links behind the config

Written 2026-12-02 by an agent (Claude Code) reading as someone who has never seen the project. Under review: `git diff 3376878..0c9fd72`, read in the worktree `review2-naive` (its HEAD, `36dbc6d`, differs from `0c9fd72` only in five files under `docs/`, by `git diff --stat 0c9fd72..HEAD`).

## How this was done

- Built the fixture site three times (`DZ_CONFIG=lspc`, `sdaz`, `blank`, each with `BASE_PATH=/ VITE_USE_FIXTURES=true npm run build`, exit 0) and saved every page with `scripts/pageText.ts save` (36 page loads each, exit 0). The saved text is in `review2-naive-scratch/pages-<config>/`; a copy of each build is in `review2-naive-scratch/dist-<config>/`.
- Read the saved `.txt` files. "Line N" below is a line of the named saved file at 1280 px; the text at 390 px was the same for the Arizona Jumpers page (`diff`, no output) and was not compared page by page elsewhere.
- Took card screenshots at 390 and 1280 px from a local server (`review2-naive-scratch/shots/`, made by `shots.mjs`), listed links with no address (`nohref.mjs`), and tapped "LSPC waiver" on the Arizona build (`waiver.mjs`). Every request to another host was stopped in the script; map tiles and the radar loop are therefore blank in the screenshots.
- No network request left the machine. Nothing was fetched from any service, so no link's destination was opened.
- The authors' account (`docs/dz-values-move-2026-12-02.md`) was read last. Each finding says whether that account already lists it. Most of what is LSPC's on the other two builds is listed there; the findings below are either not listed, or listed as "still LSPC's" where the words on the page do more harm than that label suggests.

"Seen" means the words are in the saved text, a screenshot or a script's output. "Impression" means a reading of them.

## Reader 1: a jumper at Skydive Arizona, on the sdaz build

What is plainly mine on the page: the header line ("Skydive Arizona · Eloy, AZ · obs from KP08"), the station and its distance on every card ("OBSERVED at KP08 (13 mi NE of the DZ)", "Coolidge Municipal Airport · ~13 mi NE of the DZ"), sunrise and sunset (6:43 AM, 5:35 PM, in Phoenix time), the radar (KIWA), the forecast links (the reference point's coordinates), the pilot links centred on the drop zone, and the ten "At the DZ" links. What is not mine is mixed into the same cards, mostly without a word to tell them apart.

### A1. The "LSPC waiver" button moves the flag to another club's limits on the Arizona page

- Page: Jumpers and every trial page with the profile selector, both widths. Seen (the header in the saved text; the tapped state by `waiver.mjs` at 390 px, tier "0-5 jumps" only).
- Words: the selector reads "USPA BSR" / "LSPC waiver". Tapped, the card's subtitle becomes "Student · LSPC waiver 0–5", the bar reads "Caution ≥ 13 kt · wind or gust" and "Gust ceiling 13.9 kt · gust", and the flag says "LSPC waivered limit (students, 0–5 jumps): max wind 15 mph, gusts under 16 mph." The citations page gives the other tiers: "21+: 18/20" (line 493).
- Wrongly concluded: that a waiver of the student wind limit is in force at Skydive Arizona, at these figures. With a tier chosen, a steady wind between the BSR's 14 mph and the tier's 15 to 18 mph raises no Surface wind flag for an Arizona student. The source link under the flag ("LSPC Waivered Wind Limits ⓘ") has an empty address and opens this same page in a new tab, so the reader cannot check whose limit it is.
- Authors' doc: lists "The 'LSPC waiver' button and its tiers" as still LSPC's, and the empty address. It does not say the button changes what flags on another drop zone's page.

### A2. "so it binds no student here" is said of Arizona

- Page: Jumpers line 33 (the Surface wind flag), line 65 (the Surface wind card), line 97 (Hourly wind); the same on trial Now. Seen.
- Words: "nothing on this page flags the lower limit for solo students on round reserves. No student rig at LSPC carries a round reserve (the maintainer, 2026-10-26; confirmation asked on the citations page), so it binds no student here."
- Wrongly concluded: "here" is the page's drop zone, which the header says is Skydive Arizona. The sentence reads as a statement that the 10 mph round-reserve limit binds no student at Eloy. Nobody has said that. This is an all-clear resting on a fact about another place.
- Authors' doc: lists the sentence as still LSPC's, not as false.

### A3. Nothing says Skydive Arizona has not endorsed the page

- Page: every dashboard page, the banner (Jumpers line 15), the tab title and the heading. Seen.
- Words: the tab title begins "LSPC Weather" and ends "Skydiving conditions for NE69"; heading "LSPC Weather" over "Skydive Arizona · Eloy, AZ"; banner "In development: not endorsed or approved by USPA, LSPC, or any instructor or S&TA." and "the club wind tiers are transcribed from an undated photo of the posted sign."
- Wrongly concluded: the one organisation whose name is at the top of the page is the one the banner does not disclaim. A reader may take the page as Skydive Arizona's, or as LSPC's page about Skydive Arizona. "The club" has no referent at a commercial drop zone.
- Authors' doc: lists the title, heading and banner as still LSPC's.

### A4. Nebraska's cloud forecast sits in Arizona's sky table, named only by a station code

- Page: Jumpers, Pilots, trial Sky: Ceiling & sky card (Jumpers line 483) and Data health (line 601). Seen on the fixture build. That a live build asks for the same station is from the code (`src/api/nbm.ts` asks the relay's one fixed path), not seen live.
- Words: "The NBM rows are the NWS National Blend of Models’ bulletins for KPMV: a second forecast beside the NWS one, which it can disagree with"; Data health "KPMV NBH 19Z · NOAA's bucket via the relay". The rows "NBM %", "NBM ceil", "NBM base" are drawn in every day's table.
- Wrongly concluded: that KPMV is a station near Eloy. Nothing on the page says KPMV is in Nebraska; the reporting station two cards up is KP08, so a reader would take KPMV as a second local station.
- Authors' doc: lists "The NBM rows 'for KPMV'" as still LSPC's and says a live Arizona build would ask the relay for KPMV's bulletins.

### A5. Figures measured in Nebraska are stated as measured at KP08

- Pages: Ceiling & sky, behind "Stats for nerds" (Jumpers line 489); `#wind-errors` line 7; `#parity` lines 499 and 500. Seen.
- Words: "How the NWS and Open-Meteo cloud cover compared with KP08, April to October 2026 ... KP08 is about 13 mi away. On hours it reported a ceiling: NWS 73%"; "The reports are KP08, ~13 mi NE of the drop zone" under the page title "How far the wind forecasts were from KPMV"; "usairnet's times are for KP08, ~13 mi NE of the drop zone".
- Wrongly concluded: that six months of forecasts were scored against the Coolidge station. They were not.
- Authors' doc: lists all three as false, and says no build but LSPC's should be shown to anyone until they go. Nothing in the build carries that warning (D7).

### A6. Two more sentences of the same kind, not on the authors' list of false ones

- Pages: `#winds-method` line 19; Radar card, behind "Stats for nerds" (Jumpers line 575). Seen.
- Words: "The card counts altitudes from the field’s published elevation, 1,508 ft. His tool counts from the ground Open-Meteo’s terrain gives at the map pin: at this dashboard’s point ... a few feet from the field’s figure"; and "The marker’s position is derived from the DZ coordinates and the image’s georeferencing, which NWS does not publish: it was measured against county boundaries."
- Wrongly concluded: (a) that 1,508 ft is a published field elevation and that the model's ground is within a few feet of it. The config calls 1,508 ft a USGS point reading at a reference point that is "not a landing area", and the Winds aloft card on the same build says the two differ by 327 ft (line 151; that figure is the fixture's, see D6). (b) That the ring on the Phoenix radar image was placed by a measurement. `src/config/site.ts` lines 181 to 188 say the measurement was made on three radars in Nebraska and Iowa.
- Authors' doc: says in passing that the georeferencing "is still not measured at that latitude"; neither sentence is on its list of false ones.

### A7. The forecast-gust note reads as a property of the Eloy forecast

- Page: Surface wind card, behind "Stats for nerds" (Jumpers line 69). Seen.
- Words: "The Forecast flag reads the NWS forecast gust for the drop zone. From 2026-04-01 to 2026-10-25, set against KPMV's reports, that gust ran above the reported gust in 62.9% of the 978 gusting hours ... The comparison."
- Wrongly concluded: "that gust" is the drop zone's forecast gust, so the reader takes the 62.9% and the "+1.5 kt" as how the Eloy forecast behaves. The words "KPMV's reports" are true but mean nothing to someone who does not know the code. "The comparison." is drawn in link colour and leads nowhere (A12).
- Authors' doc: lists the note as still LSPC's.

### A8. The TAF card and the pilot links name a Nebraska station and field

- Page: Pilots (lines for the TAF card and "Pilot briefing links"), trial Pilots. Seen, and in the screenshot `shots/sdaz-pilots-TAF_forecast_@390.png`.
- Words: "Terminal Aerodrome Forecast for Phoenix-Mesa Gateway Airport (KIWA); KPMV issues none. Regional guidance, not field-specific to NE69."; "NOTAM Search (FAA) NOTAMs for KPMV and the airports around the drop zone."; Nearby METARs "Data: IEM observations · Nebraska ASOS" (link to `NE_ASOS`).
- Wrongly concluded or unable to do: a pilot told to look up "NOTAMs for KPMV" searches the wrong airport. The other two are plainly wrong to anyone who knows the codes and noise to anyone who does not.
- Authors' doc: lists all three (its open item 6).

### A9. The usairnet link mixes a Nebraska label with the Arizona station

- Page: Ceiling & sky card (Jumpers lines 491 and 493; links at lines 686 and 694). Seen. Where the link leads was not opened.
- Words: "Same NWS forecast as the usairnet KPMV page, here for the drop zone’s own grid point rather than the station." The address is `...code.cgi?state=NE&sta=KP08`.
- Wrongly concluded: that a "usairnet KPMV page" is a second reading of this page's sky. The address asks Nebraska for an Arizona station.
- Authors' doc: lists it.

### A10. Exit altitude and exit separation are worked for another drop zone's aircraft

- Page: Winds aloft and Freefall drift cards (Jumpers lines 143, 228, 289 to 298), trial Aloft. Seen.
- Words: "Showing key altitudes to 10,000 ft (LSPC’s usual max)."; "True airspeed, from 75 kt indicated: about 91 kt"; "Solo jumpers, at least 1,000 ft: between exits 11 s"; "LSPC’s Cessna 182s typically fly jump run at about 75 to 80 kt indicated (the maintainer, 2026-11-24 ...), so the airspeed box opens on 75 kt."
- Wrongly concluded: the seconds are printed as figures for this page's drop zone, and the reason for the 75 kt is three lines below, in a paragraph. The config says Skydive Arizona flies Twin Otters and Skyvans to 13,000 ft and that no jump-run airspeed is known for them. A reader who takes "11 s" at face value is using a Cessna's figure. The table also opens folded at 10,000 ft for a drop zone whose usual exit is above it.
- Authors' doc: lists both sentences as still LSPC's.

### A11. "At the DZ, the drop zone’s own pages" lists pages that are not the drop zone's, and a waiver link nobody opened

- Page: About (and trial More). Seen.
- Words: "At the DZ / the drop zone’s own pages / ... AXIS tools: AXIS Flight School’s conditions page, manifest calls and exit-separation calculator / Online waiver / ... AXIS Flight School / AXIS Pathfinder badge criteria ... These are the drop zone’s pages, not this site’s".
- Wrongly concluded: that AXIS's pages are Skydive Arizona's, and that "Online waiver" is the drop zone's jump waiver. `src/config/dz/sdaz.json` says of that link: "Not opened, so whether it is the drop zone's waiver or the gear store's is not read." That doubt does not reach the page.
- Authors' doc: not mentioned.

### A12. Words drawn as links that lead nowhere

- Pages: Jumpers ("The comparison", "the comparison"), `#parity` (five "write-up"), `#wind-errors` (five doc names such as "docs/nws-gust-archive.md"), `#winds-method` ("the comparison"), `#citations` ("LSPC Waivered Wind Limits", twice). Seen: `nohref.mjs` on the sdaz build reports each in the link colour, rgb(74, 168, 255), against grey text; the citations pair has `href=""` and a pointer cursor.
- Unable to do: follow the evidence a sentence points to. On a phone there is no cursor to show that a blue phrase is dead. The citations link opens the same page again in a new tab.
- Authors' doc: says "A write-up's link keeps its words and has no address" and lists the empty club link. It does not say the words still look like links.

### A13. The citations page asks an Arizona reviewer about LSPC, mixes in Arizona's figure, and gives nowhere to send the answers

- Page: `#citations`. Seen.
- Words: line 326, "from this DZ an exit at or above 8,492 ft AGL is in the 5 SM row ... Hop-and-pop exits at LSPC are well below 10,000 ft MSL (the maintainer, 2026-10-31 ...), so a hop-and-pop is in the 3 SM row throughout"; line 477, "KPMV’s altimeter setting is reduced to the drop zone’s 1,182 ft, not KPMV’s own 1,204 ft"; line 13, "This site’s repository is not set, so the answers cannot be sent as an issue: copy them, or select the text under “Answers as text”."
- Wrongly concluded or unable to do: the 8,492 ft is Arizona's (worked from the config) and the sentence after it is LSPC's, so the reader cannot tell which drop zone the claim is about. 1,182 ft is not this page's field elevation (the Density altitude card says 1,508 ft). Having copied the answers, the reviewer is not told who should get them.
- Authors' doc: lists the LSPC claims and the "cannot be sent" line; not the missing recipient.

### A14. Cards that do not say whose equipment they describe

- Pages: Canopy ("Exit weight & wing loading / student canopies (PD Navigator)", "Gear is one student rig weighed (about 32 lb)"); Pilots ("Density altitude / C-182 climb performance"; "The ground-wind limits for students and the club waiver are on the Jumpers tab"). Seen.
- Wrongly concluded: that Skydive Arizona's student canopies are Navigators in these four sizes. Unlike A10, no drop zone is named, so nothing tells an Arizona student the card was written for another place.
- Authors' doc: lists all of them.

### A15. Words that read as advice or a verdict (older than this change)

- Page: Jumpers. Seen. None of these is new in the diff; they are quoted because the brief asks for them.
- Words: "Plan to spot upwind: exit ~8,615 ft · 1.63 mi toward SSW (212°) of the target so you drift back over it." (an instruction, with its caveat two paragraphs down); "Flight category VFR" (a one-word label in the card's headline place); the 10-day outlook's "☀️ Clear", "⛈️ Thunderstorm", "🌫️ Fog".
- Impression only that a reader takes the first as a plan to follow.

### Where the Arizona page handles an absence well

The jump-run key is clear to a newcomer: "The line is drawn through the centre of the image: this page’s reference point, where its forecasts are read, which is not a landing area. The landing areas are not drawn. This page holds no GPS point for a jump run." It does not read as "nothing to worry about". What it leaves out is under "What an Arizona jumper would most want" below. The Share page ("This site’s address is not set, so there is no code or link to share.") is also plain, and no other drop zone's address is printed.

## Reader 2: a drop zone operator previewing the blank build

### B1. "not set" does not say by whom, or what to use meanwhile

- Page: blank Jumpers and Pilots: Radar, TAF and Nearby METARs cards, both widths (`shots/blank-jumpers-Radar@390.png`). Seen.
- Words: "Radar / not set / No radar site is set for this drop zone."; "TAF (forecast) / not set / No TAF station is set for this drop zone."; "Nearby METARs / not set / No nearby stations are set for this drop zone."
- Wrongly concluded or unable to do: the same page has a panel headed "Set your own thresholds", so "not set" reads as something the reader could set. An operator is not told that the value belongs in the config file; a jumper on such a page is given no other place to look (the TAF and radar cards print no link). The absence does not read as "no weather", which is the important thing, but it leaves the reader with nothing to do. Impression as to the "setting" reading.
- Authors' doc: gives the wording as its own choice and asks the maintainer about it (open item 1).

### B2. The one point given is drawn and named as "the landing area"

- Page: blank Jumpers, Freefall drift card (line 287), trial Aloft. Seen.
- Words: "Offset from the landing area (nautical miles)"; "Orange ring: the landing area, the one point this page holds for the drop zone; the line is drawn through it."
- Wrongly concluded: the blank config gives a `referencePoint`, which `src/config/dz/shape.ts` line 389 describes as "The one point the forecasts, the distances and the elevation are read at." An operator who fills in only that gets it ringed and called the landing area, without having said it is one. The rule is written down (`docs/dz-config-shape.md`, "No `site.landingAreas`: the reference point is the one landing area") but not on the field an operator fills in.
- Authors' doc: gives the wording as the plan's.

### B3. Several gaps are silent, so the preview does not show what could be filled in

- Pages: blank About and trial More (no "At the DZ" card), every footer (no "Share this site", no "Source on GitHub"), header (no town, no identifier), Pilots links (no "Nearby METARs" line), Data health (no TAF row). Seen, by `diff` against the lspc build's text.
- Unable to do: tell from the page that these parts exist. Each silence is reasonable for a jumper; for the operator the brief describes, the preview hides five things a config could add.
- Authors' doc: lists each as shown or not shown; does not treat the operator's view.

### B4. The blank preview is full of LSPC's facts with nothing marking them as another place's

- Page: blank Jumpers lines 3, 8, 36, 68, 100, 146, 301, 605. Seen.
- Words: "LSPC Weather"; "LSPC waiver"; "No student rig at LSPC carries a round reserve ... so it binds no student here"; "(LSPC’s usual max)"; "LSPC’s Cessna 182s typically fly jump run at about 75 to 80 kt"; "the LSPC waiver’s posted tier".
- Wrongly concluded: an operator cannot tell which of these the config will replace, which are the template's defaults and which are one club's facts printed on a page named "Sample Drop Zone". The sample's station and coordinates are Nebraska's too, which the page does not say.
- Authors' doc: says most of each page is still LSPC's and that the blank config's place is LSPC's point by design.

### B5. On fixtures, a filled-in config's TAF and nearby stations look broken

- Page: sdaz Pilots (`shots/sdaz-pilots-TAF_forecast_@390.png`, `shots/sdaz-pilots-Nearby_METARs@390.png`), Data health on every sdaz page. Seen.
- Words: "TAF unavailable", then "No current TAF for KIWA/KPHX/KSDL. Retrying automatically; the raw TAF is on the AWC link below."; "KP08 Coolidge no report / KCGZ Casa Grande no report"; the raw report line "KPMV 271320Z AUTO 19012G22KT ..." under "KP08 · obs 12:55 PM"; Data health "TAF error: No current TAF for KIWA/KPHX/KSDL".
- Wrongly concluded: an operator previewing a config on the sample data would think the TAF chain or station list is wrong. The only notice that the data is a sample is one line in the Data health card near the foot ("Showing sample data (offline / dev mode), not live weather."), and "Retrying automatically" says the opposite of what is happening. "The AWC link below" is labelled "NWS TAF".
- Authors' doc: lists these under "From the fixtures, not the code".

### B6. The Share page keeps a heading with nothing under it

- Page: blank and sdaz `#share` (`shots/blank-share-_top@390.png`). Seen.
- Words: "Scan to open the dashboard" over "This site’s address is not set, so there is no code or link to share."
- Minor: the body is plain; the heading promises a code. The page is reached only by typing its address, since every link to it is gone.

### B7. The "overdue" gap is the best-explained one

Not a fault. "How often this station usually reports is not known here, so this page cannot say when a report is overdue." (blank Jumpers lines 28 and 598) says what is missing and what follows from it, in the flag list where the overdue line would be. An operator still is not told this is a value to measure and add.

## Reader 3: a regular LSPC reader, on the lspc build

### C1. Nothing read as new

Read the lspc build's Jumpers, Pilots, About, Share and trial More pages, and the lines where the other two builds differ from it. No sentence, label or link looked added, changed or missing against what the page says about itself. This was a reading, not a proof: the starting commit was not built here, so the authors' claim of 72 identical files was not re-run.

### C2. Oddities a regular might notice, none of them from this change

Seen in the lspc build's saved text; each is in a file the diff does not touch or is the fixture's doing.

- `ceiling-errors` line 9: "the one the Blair AWOS (KPMV) reported". Every other page calls KPMV "Plattsmouth Municipal / Douglas V Duey Field" (`public/ceiling-errors/index.html` line 150).
- `#citations` line 477 says the field is "12 miles from the station"; every card says "11 mi ENE".
- About line 11: "unless it is unreachable, when those cards name the fallback that answered, if one did". The project's notes say the winds aloft have had no fallback since 2026-11-23.
- Header: "Lincoln Sport Parachute Club (Brown's Airport) (NE69)", two brackets in a row.
- Fixture only: the TAF card says "Issued Sat 2:20 PM" and then "This TAF’s valid period ended at Wed, Oct 28"; Nearby METARs rows read "28 days ago".

## A new developer

### D1. A comment says a link "is not drawn" where it is

- File: `src/config/site.ts` line 276: "Nothing where the config names no repository: the words stay and the link is not drawn."
- Seen: the anchor is still rendered without an address and takes the link colour (A12); for `CITATIONS.lspcWaiver` it is rendered with an empty address (`src/config/thresholds.ts`, the `?? ''` beside line 520).
- Wrongly concluded: that callers of `repoDoc` already handle the missing case.

### D2. Nothing in a component tells config-read text from typed text

- Files: `src/components/TafPanel.tsx` lines 137 and 138 (`{st.name} ({st.id})` and then typed "KPMV issues none ... NE69" in one sentence); `src/components/CeilingSkyPanel.tsx` line 212 (the config's station beside `CLOUD_COMPARISON`, LSPC's figures) and line 237 ("usairnet KPMV page"); `src/config/sources.ts` line 179 (`iemNebraska`, used for any network at `NearbyMetarsPanel.tsx` line 73), line 187 (`state=NE`), line 293 ("Plattsmouth (" typed into a function written for any private-use field), line 304 ("NOTAMs for KPMV"); `src/components/WindsAloftPanel.tsx` line 268; `src/components/ProfileSelector.tsx` line 67.
- Unable to do: find the typed leftovers from the code. `src/config/site.ts` itself is clear about what it reads. The leftovers are listed only in the authors' doc (open item 6 and the table); the lines carry no marker, and a search for "KPMV" under `src/` returns over sixty files. The mixed sentences are the ones that turn false on another config (A5, A6, A8).

### D3. `isLandingArea` is decided by an absence

- File: `src/config/site.ts` line 118, `isLandingArea: site.landingAreas === undefined`.
- Wrongly concluded: see B2. A reader of `SiteConfig` gets a good comment on the field; a writer of a config does not learn that leaving a list out makes a claim about the ground.

### D4. The "not set" branches are easy to find

Not a fault. A search for "is set for this drop zone" or `subtitle="not set"` finds the three cards (`TafPanel.tsx`, `RadarPanel.tsx`, `NearbyMetarsPanel.tsx`), each an early return with a comment saying why the card stays; `SharePage.tsx` and `CitationsPage.tsx` have their own, also commented; the interval line is one constant (`REPORT_INTERVAL_UNKNOWN`, `src/domain/reportAge.ts`). The JumpRunMap's three cases are named at the top (`CENTRE_NAME`, `CENTRE_MARK`) and read well.

### D5. `site.ts` says it holds no drop zone's value, with one that was measured at three

- File: `src/config/site.ts` line 10 ("No value of any drop zone is written in this file") and lines 181 to 208 (`RADAR_IMAGE_GEOREF`, "Measured 2026-09-22 against KOAX, and cross-checked on KUEX and KDMX").
- Impression: the figures are meant as the product's, not a place's, but they have been checked only near 41°N and now place a ring at 33°N (A6). A newcomer would not think to doubt the ring.

### D6. The page comparison sees less of the other two builds than its page count suggests

- File: `scripts/pageText.ts` (its header lists what it does not see; this adds to that list).
- Seen: on the sdaz build the TAF card is only ever in its error state and Nearby METARs only ever "no report" (B5), the raw report and the model's ground height (1,181 ft) are the Nebraska fixture's, and on every build the TAF fixture is in its "ended" state at the fixed clock. A tapped state (A1) is outside it, as the header says.
- Wrongly concluded: that "36 of 36 page loads saved" for sdaz means its cards were seen working.

### D7. Where the authors' doc and the pages agree, and where they part

- Agrees with what was seen: the table "What a missing part shows", line for line, on the blank and sdaz builds; the three false places (A5); the list of what is still LSPC's by page; the fixture artefacts; 18 pages at two widths.
- Not in the doc: that the waiver button moves the limit on another drop zone's page (A1); "binds no student here" as a false statement and not only a leftover (A2); the two further sentences in A6; that addressless links still look like links (A12); the AXIS pages and the unopened waiver link under "the drop zone’s own pages" (A11); who receives copied citation answers (A13).
- The doc says "Until then no build but LSPC's should be shown to anyone." Nothing in a non-LSPC build says so: no banner, no build-time refusal, no line on the page. A reader handed the Arizona address has only the page.
- `docs/dz-config-shape.md`, "What a missing part means", lists in the present tense what the pages do not do yet: "No `limits` ...: the page holds no wind policy from this drop zone" (the Arizona page offers the LSPC waiver) and "No `page.disclaimerNames`: the banner names the short name, then the name" (the banner names LSPC). The paragraph above the list says later phases do this; the bullets read as done.

## What an Arizona jumper would most want from this page that it does not yet give

1. A statement that this is not Skydive Arizona's page and that Skydive Arizona has not endorsed it, in the banner, with its own name.
2. Its own landing areas on the image, and the restriction the config already holds for one of them ("often reserved for military training, do not land here without approval from the safety officer"), in view. Today the key says only that the landing areas are not drawn.
3. The drop zone's own landing-hazards note. The config holds its source and five wind cases; no page shows a word of it or links it.
4. Exit altitude that opens on what the drop zone flies (the config says up to 13,000 ft AGL), and exit separation that either uses its aircraft or says plainly that no airspeed is known for them, with a pointer to the drop zone's own Daily Conditions board, which the config says posts the jump run's direction and ground speed.
5. A plain line that the page holds no wind limit of Skydive Arizona's own (the config's `limits` is empty), in place of another club's waiver tiers.
6. A cloud-base forecast for its own station, or none: not KPMV's.
7. A TAF card, pilot links and nearby-stations credit that name Arizona stations only.
8. Student-equipment cards (wing loading, the round-reserve sentence) that are either the drop zone's or absent.
9. Comparison figures ("how the forecast has compared with the station") for its own station, or the comparison left off.
10. Somewhere to send a citations review.

## What was not looked at

- Any live page or live data: every render was the fixture build. Nothing here says how a live Arizona build behaves (whether the relay answers it, whether KP08's feeds parse, whether a KIWA TAF draws).
- Where any link leads. No address was opened, including the ten "At the DZ" links, the usairnet address and the Chart Supplement address.
- The aerial image and the radar loop: both were blank in the screenshots, so the jump-run line and the radar ring were seen only against an empty frame, and whether either sits in the right place was not judged.
- The 320 px width, the light theme, and any font but the sandbox's.
- Tapped states other than "LSPC waiver · 0-5 jumps" on the Arizona build: Licensed, the other tiers, mph, "As Schulze", a jump-run offset, the 36 h and 72 h charts, the closed flag bar on the trial pages, the banner after "Got it".
- The `.dom.txt` files, except to read the address of the links in A12.
- The text at 390 px, beyond the Arizona Jumpers page (same as at 1280) and the screenshots.
- The lspc build against the starting commit: `3376878` was not built, so "unchanged for LSPC" rests on the authors' run.
- The tests in the diff (`tests/dz*.test.ts`, `tests/pageText.test.ts`, `tests/support/appAt.ts`) and whether they can fail; `npm test`, lint and typecheck were not run.
- `scripts/liveSite.ts`, `scripts/reportCadence.ts`, `scripts/shareQr.ts`, `vite.config.ts`, `src/api/iem.ts`, `src/api/nws.ts`, `src/hooks/useWeatherData.ts` and `src/domain/sourceProvenance.ts` beyond the lines quoted above.
- The correctness of the Arizona config's values (coordinates, elevation, the 20-minute interval, station names). Distances and bearings on the page were checked only by rough arithmetic from the config's coordinates.
- `docs/reviews/2026-12-02-round-one-*.md` in the worktree and the other files in `/home/user/dirt-dive-lanes/reviews/` (that folder's file names were listed once; none was opened), so this review may repeat or contradict them.

## Left behind

- `review2-naive-scratch/`: the three saved page sets, three copies of `dist/`, the build and save logs, `shots/` and three small scripts. Nothing there is tracked.
- `review2-naive/dist/` holds the last build (the blank config's); `git status` in the worktree is clean, so it is ignored. No tracked file was changed.
