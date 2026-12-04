# Skydive Arizona: a handoff of facts, and what was checked against it (2026-12-01)

**Read this first (added 2026-12-02; nothing below was changed).** The distances below (KP08 12.9 mi NE, KCGZ 14.6 mi NW) were measured from the survey's first point, 0.44 mi from the reference point; from the reference point they are 12.7 mi NE and 15.0 mi NW, which is what the config and its tests hold. The survey documents this file says are on an archive branch are in this tree. "No wind limit for SDAZ" below means a search of the drop zone's website found none; its on-site board and its waiver were not read, and the config records it so (`limits.noneFound` in `src/config/dz/sdaz.json`). The hazards document's later sections, "not read past the first two pages" in the first list, were read on 2026-12-02 and each section's risk is quoted in the config.

The maintainer pasted a handoff note on 2026-12-01, written by a planning session of hers that had not seen this code. It is kept whole at the foot of this file. This part sets it against what the earlier survey found (`docs/sdaz-source-survey-2026-11-30.md` and `docs/sdaz-wind-limits-research-2026-11-30.md`, on the branch `archive/lspc-weather-working-2026-12-01` until they are brought onto `main`), says what was read again the same day, and lists what is assumed, left out and deferred, as the note asks.

## Read again on 2026-12-01

SDAZ's two policy PDFs, fetched from the addresses in the note (both answered 200 to plain curl; each file's own creation date is 2014-01-14):

- **The landing areas' names, which corrects the survey.** Page 1 of the canopy-flight policy is an aerial map headed "Landing Area Rules" with four labels: "Swoop Pond", "North Landing Area", "South Landing Area" and "Tunnel Landing Area". The survey said the third rectangle, south of the wind tunnel, "is named in neither" document: it had read the PDFs' text, and the names are lettering in the picture. The pin the survey calls East is, by its place on that map, the Tunnel Landing Area (matched by eye against USGS's image, not by coordinates).
- **What the map says of each:** North, "100 jumps required", "landings east/west only", "no turns over 180 degrees"; South, "landings north/south only", "no turns over 90 degrees"; Swoop Pond, "North Landing Area rules apply unless approved by the safety officer"; Tunnel, "often reserved for military training, do not land here without approval from the safety officer".
- **The rest of the note's rules are in the text as given:** the pattern "is considered to begin at 1,000 feet (300 meters) above the surface", no S-turns and no flight in deep brakes in the pattern, landing direction "established by the tetrahedrons", opening above 4,000 ft needing manifest told and the safety officer's clearance, and under 100 jumps "you must land in the South Landing Area".
- **The hazards document files its hazards under wind conditions in words, not bearings:** "All wind conditions", "With light or calm winds, or direct cross wind in the North Landing Area", "With winds from the south or southwest in the North and South Landing Areas". Its sections on a northeast or east wind were not read past the first two pages' text.

## Where the note and the survey agree

AXIS's point (32.806, -111.58) and its 1,510 ft, beside USGS's 1,506 to 1,510 ft at the survey's pins; America/Phoenix (the NWS point lookup says the same); AXIS's page reading KCGZ; the aircraft; that SDAZ publishes no wind limit; and the gear shop's rental figures.

## What the note asks to have checked, answered from the survey

No reporting station at Eloy's airport is in the NWS gridpoint's list or in IEM's `AZ_ASOS` network (read 2026-12-01Z). The nearest are KP08 at Coolidge, 12.9 mi NE, and KCGZ at Casa Grande, 14.6 mi NW. Eloy Municipal's identifier was not read by either session.

## New in the note

The street address and public contact details; winter hours; the two altitudes AXIS highlights (about 5,000 ft and about 13,000 ft); the swoop pond and the tunnel area's restriction; the pattern rules and the hazards by wind; what a licensed visitor must bring and the currency periods; the load organizers' calendar at `lo.axis.center` (served over http); lift-ticket prices; the gear shop's address; three more pages to link.

## What this app's rules make of it

- **A hazard note that appears when the wind is from a matching direction: not as proposed.** The source gives its cases in words ("south or southwest", "light or calm winds, or direct cross wind"), so the app would have to choose the bearings where a case starts and stops, and a figure nobody published may not raise a note. The wind is also read 13 to 15 miles from the field, the documents are from 2014, and a note that shows for some directions makes its absence read as "no hazard today". The pattern this app already uses fits: the DZ's hazards as a standing note, all cases always in view, quoted, dated and linked, with the observed direction beside it and the reader doing the matching. Hers to decide.
- **Hours, prices, rental terms, requirements and currency periods: links, not copies**, as settled on 2026-11-30 for a DZ's own pages. They change without notice and a copy reads as the DZ's word.
- **The two altitudes are AXIS's highlights, not SDAZ's stated exit altitudes**, and the page does not say whether they are above the ground or above sea level. The exit altitudes for a config are still hers or the DZ's to give.
- **No wind limit for SDAZ.** None is published, so a config carries none, and LSPC's posted tiers stay LSPC's. USPA's student limit (BSR 2-1 H) is not a drop zone's and applies as it does now.
- **The caution the note asks for exists:** the banner already says who has not endorsed the page, that it does not decide, and how far the reporting station is. For SDAZ the station and distance come from its config.
- **SDAZ's map images are linked, not embedded**, as the note says.
- **The tunnel area changes what a pin means.** It is not a landing area a visitor may plan on, so a config that draws it has to say so beside it, in the DZ's words.

## Assumed

1. That the survey's East pin is the Tunnel Landing Area (matched by eye on the map, as above).
2. That the two 2014 PDFs are still SDAZ's policy. Checked later the same day (below): the site presents them as current and nothing newer replaces them; they are unrevised since 2014.
3. That everything the note marks "reported" is as reported: the camera-jump minimum, the pricing page, the blog post, the facilities page.

## Left out of the app, on purpose

Prices, hours, contact details, rental terms, the visitor requirements and SDAZ's images. Each is reached by a link in the "At the DZ" list.

## Deferred, for the maintainer

1. Which station a first SDAZ config reads: KP08 is nearer, but the NWS feed's decoded wind for it was null when read (2026-12-01Z) and it is in IEM's list only; KCGZ is the one AXIS shows. Read 2026-12-02 00:57Z for her question "Args for KP08 (nearer) or KCGZ?": IEM's routine reports over two days are 144 from KP08, at :00, :20 and :40 of every hour, and 47 from KCGZ, at :56; both carry wind, visibility, sky and temperature in nearly every report and both are automated (AO2); KCGZ's carry the tenths-of-a-degree group and KP08's do not; KCGZ's latest ended with the maintenance flag and a precipitation-sensor remark. The NWS API answered for both by name that minute, KP08 with a wind speed this time and KCGZ with a report 20 minutes newer than IEM's latest routine one, so NWS holds intermediate reports for KCGZ that IEM's routine list does not. Recommended to her, provisional until she says: KP08 as the station the flags read (nearer, and three reports an hour on the faster feed), KCGZ named second as the cross-check and as what AXIS shows; which of the two is nearer the field's own wind is not known and would take a season's comparison.
2. The hazards note: standing, as recommended above, or some other form.
3. Whether the reference point stays the middle of the three rectangles now that one of them is the restricted tunnel area. It is a point for reading data, not a mark, so nothing breaks either way; the middle of North and South is the alternative.
4. Whether the swoop pond gets a pin, and whether the tunnel area keeps one.
5. SDAZ's hop-and-pop altitude, and whether it is the 5,000 ft AXIS highlights. Its full altitude is settled below: 13,000 ft above ground level, in its own words.
6. Whether SDAZ's own Load Organizers page goes on the links list (it links the calendar, so the http-only address is not needed).
7. Whether the Experienced Skydivers page, the two policy PDFs, the blog post and USPA's travel page go on the links list.
8. Eloy Municipal's identifier: unread. (The tracking PDF, the hazards document's remaining sections and the C and D currency period were read later the same day, below.)
9. How the Drift card should defer to SDAZ's Daily Conditions board, which posts the jump run's direction and ground speed.

## What else SDAZ's site holds, read 2026-12-01 about 19:35Z

She asked, of the assumption that the 2014 PDFs are still policy: "can you find anything else on their website?" Read with plain curl: the site's page sitemap (40 pages, each with its last-changed date; the posts sitemap answered 500, so the blog is not listed), the Experienced Skydivers page, the Aircraft Policies page, the eight PDFs the first links, and the learn-to-skydive, tandem, pricing, facilities, load-organizers and terms pages.

**On whether the 2014 documents are current: the site presents them as current, and nothing newer replaces them.**

- The Experienced Skydivers page (last changed 2026-09-25 by the sitemap) links each under present-tense words: "Please take the time to review our safety precautions before visiting"; "Landing Patterns: We have three grass landing areas and a lot of canopies in the sky. Please follow these guidelines!" (the canopy-flight policy); "Hazards: There are certain risks associated with skydiving, canopy flight, and with Skydive Arizona's location & weather" (the hazards document).
- No other page in the sitemap and no other linked document covers landing areas, patterns or wind.
- Against: six of the eight PDFs were made on 2014-01-14 by their own metadata and carry no revision date (the server's date on all eight is 2024-08-21, a re-upload). They say "Dropzone Safety Officer (DZSO)" where the Aircraft Policies page and the 2021 pond card say "Ground Safety Officer (GSO)", so the role's name has changed since and the PDFs were not revised for it. The set does get newer documents when there are any: the pond card is from 2021-08-27, the USPA rig flowchart from 2023-01-19.
- So the assumption stands as: current by the site's own presentation on 2026-12-01, unrevised since 2014, and the briefing on the day is the authority.

**Found, and bearing on a config:**

- **Full altitude is 13,000 ft above ground level, in SDAZ's words.** The tandem page: "you'll jump from up to 13,000 feet above ground level". The 2014 low-pass policy: "full altitude (13,000 feet/4,000 meters)", with passes at 8,000 and 10,500 ft as its examples. No hop-and-pop altitude is stated in what was read. This settles the highest exit altitude and its datum; the usual hop-and-pop altitude is still open.
- **SDAZ posts the jump run itself.** Aircraft Policies (page last changed 2024-08-21): "Check the jump-run direction and ground speed on the Daily Conditions board before boarding the tram so that you know how much exit separation to give. Note that ground speed may vary from what is posted," and whoever is nearest the pilot can read the ground speed off the GPS once the green light is on. Also: "Exit on the green (do not self-spot for location)". For the Drift card: at SDAZ the bearing and the ground speed are the DZ's to give, so the card's worked figure has to say the board and the GPS come first.
- **The fleet, in its words:** "six Twin Otters and seven Skyvans", each carrying 23 jumpers, "a classic DC-3 and Beech-18 for special events". The Huey is not on that page.
- **Exit order, as listed there:** hop and pops, skyboards, belly groups largest to smallest, flat-trackers, freefly groups largest to smallest, angle-flyers, students, tandems, wingsuits, high pulls.
- **A fourth wind case in the hazards document** that the note does not list: "With winds from the north in the North Landing Area" (a crosswind pushing a canopy across the area toward obstacles). With it the document has five headings: all wind conditions; light or calm winds or a direct crosswind; south or southwest; north; northeast or east.
- **Currency for C and D licences:** 180 days (the note left it out).
- **By jump number, from the PDFs:** tracking and angle flying under 100 jumps only with an instructor or organizer, 100 to 200 only on dives an approved organizer or instructor leads; wingsuits open no lower than 2,500 ft; the swoop pond needs a C licence and at least 500 skydives, 500 high-performance landings with 100 in the last 12 months, and is landed only from a hop-and-pop pass; a camera, "you'll need 200 jumps" on the page, which the PDF gives as USPA's recommendation.
- **The tracking document the note could not read** opened here (2 pages); it is about airspace and jump run, not weather.
- **SDAZ's own Load Organizers page** links the organizers' calendar, so the links list can point there and not at the http-only address. It lists organizers by first name; none is recorded here.
- **Still no wind limit:** none of the eight PDFs or the pages read gives a wind speed, for students or anyone.

**Not read:** the blog (its sitemap failed; the post the note names answers 200 and was not opened), the events pages, and anything behind the waiver.

## The note as given

Pasted by the maintainer on 2026-12-01, unchanged.

# Handoff: Skydive Arizona (SDAZ) facts for an SDAZ fork of lspc-weather

You are adapting Amelia's lspc-weather app (built for her home dropzone, LSPC in Weeping Water, NE) into a version for Skydive Arizona in Eloy, AZ.
This note collects what a planning session found about SDAZ.
I have not seen the lspc-weather code, so I don't know its structure, data sources or settings; map these facts onto it yourself, and ask Amelia where the app's design is unclear.

Each fact says where it came from and whether it was read on the source itself ("read") or reported by a research agent and not rechecked ("reported").
Please list back anything you assume, leave out or defer, so it can go on her open list.

## Location and time

- Skydive Arizona, 4900 N Taylor St, Eloy, AZ 85131.
  Phone (520) 466-3753, jump@skydiveaz.com.
- Landing area coordinates: latitude 32.806, longitude -111.58, field elevation 1,510 ft (460 m) MSL.
  Source: AXIS conditions tool, "SDAZ Main Landing Area" (read via a fetch tool, not the raw page).
- Time zone: America/Phoenix (MST, UTC-7, no daylight saving time).
  The AXIS load organizer calendar also uses ctz=America/Phoenix (read).
- Winter hours: open 7 days, 7:45 am to 5 pm (or sunset), "We're jumping every day, weather permitting!"
  Source: footer of https://www.skydiveaz.com/event/christmas-boogie/ (read from Amelia's screenshot, Nov 2026).
- Altitudes: AXIS treats about 5,000 ft as hop-and-pop and about 13,000 ft as full altitude (read via fetch tool).
  Because the field is 1,510 ft MSL, check whether your app's altitudes are MSL or AGL; LSPC's elevation is different.

## Existing conditions tool to learn from

- AXIS Tools "Conditions at Skydive Arizona": https://axis.tools/tool_Cond.php
  Made by AXIS Flight School LLC, on the SDAZ grounds (same street address).
  Read via a fetch tool; its live tables load by JavaScript and were not captured.
- Its three sections: location data (coordinates, elevation, sunrise, solar noon, sunset); ground conditions (temperature, wind direction and speed, gusts, density altitude, heat index above 80 F); conditions aloft (ceiling and clouds, plus a table of wind direction, speed, temperature and wind chill by altitude, with the ~5,000 ft and ~13,000 ft rows highlighted).
- Its stated data sources: NOAA rucsoundings for winds aloft, aviationweather.gov for ground conditions, and an experimental AXIS weather station via Wunderground.
- The observation shown when fetched was from **KCGZ** (Casa Grande Municipal), not Eloy.
  The page says sources are gathered "around Eloy Municipal airport".
  Not checked: Eloy Municipal's own identifier and whether it reports METARs; please verify before relying on it.
- AXIS warns: "No live data!" and "Do not use this page at all, if wind conditions are volatile."
  A fork should carry a similar caution.
- Density altitude matters here: SDAZ's landing-hazards policy says to expect canopies to fly differently in high density altitude, especially in summer (read in the PDF).

## Landing areas and canopy rules

Source for all of this: two SDAZ policy PDFs, both dated 2014 but still linked from the current Experienced Skydivers page (read in the PDFs).
Treat them as possibly out of date; SDAZ's visitor briefing is the authority.

- Canopy Flight policy: https://www.skydiveaz.com/wp-content/uploads/2024/07/canopy-flight-policies.pdf
- Known Landing Hazards: https://www.skydiveaz.com/wp-content/uploads/2024/07/known-landing-hazards.pdf
  Page 2 (under-100-jumps rule, obstacles to the west, opposite-direction traffic): https://www.skydiveaz.com/wp-content/uploads/2024/07/known-landing-hazards.pdf#page=2
  (The #page=2 anchor works in most desktop PDF viewers; some phone viewers ignore it.)

Landing areas, from the "Landing Area Rules" aerial map on page 1 of the Canopy Flight PDF:

| Area | Rule |
|---|---|
| South Landing Area | Landings north/south only; no turns over 90 degrees. **Required for jumpers with fewer than 100 jumps.** Green strip just east of the main buildings. |
| North Landing Area | 100 jumps required; landings east/west only; no turns over 180 degrees. |
| Swoop pond | North Landing Area rules apply unless approved by the safety officer. |
| Tunnel Landing Area | East of the South area. Often reserved for military training; do not land without safety officer approval. |

Other rules and hazards:

- Pattern starts at 1,000 ft; no S-turns or deep brakes in the pattern.
- Final approach parallel to the fence line and centerline; the tetrahedrons set the landing direction.
- Opening above 4,000 ft: inform manifest and get Dropzone Safety Officer clearance.
- Number one landing risk: overshooting to the west in the North area; both areas have obstacles to the west.
- New to SDAZ or a new canopy: plan to land on the easternmost side of the area.
- Wind from the south or southwest: turbulence downwind of buildings and trees; North and South patterns can cross northeast of the central buildings.
  South-area jumpers: left-hand pattern, long crosswind, relatively low turn to final.
- Wind from the northeast or east: set up base far enough upwind not to come up short to the west.

These wind-direction cases suggest a useful feature: show the hazard note that matches the current surface wind direction.

Map images (extracted from the PDFs; Amelia has copies in her trip page's folder as `img/sdaz-landing-areas.jpg` and `img/sdaz-crossing-traffic.jpg`).
Linking to the PDFs is safer than redistributing SDAZ's images; ask Amelia before embedding them in a published app.

## Jumper requirements (licensed jumpers)

Source: https://www.skydiveaz.com/experienced-skydivers/ (read on the rendered page, Dec 1, 2026).

- Photo ID, 18 or older, current USPA membership.
- SDAZ does not use Burble; a logbook signed by another licensed skydiver is the only proof of experience and currency.
- Currency: A license 60 days, B license 90 days (C and D also listed; not recorded here). Otherwise a refresher course.
- Reserve repacked within the past 180 days; the rigger's seal must match the card.
- AADs not required but highly recommended; no Argus AADs at all.
- Camera jumps need 200 jumps (reported, not rechecked).

Not found anywhere: wind limits for students or low-time licensed jumpers, and jump-number minimums for particular aircraft or loads.
If the LSPC app shows wind limits, do not copy LSPC's numbers to SDAZ without a source.

## Aircraft, load organizers, prices

- Aircraft at SDAZ events: "the Otters and the Skyvans... plus the Huey and the DC3" (Christmas Boogie page, read from screenshot).
- Load organizer calendar: http://lo.axis.center/ (AXIS "AZTC Load Organizer Calendar", an embedded Google Calendar in America/Phoenix time, read with a headless browser Dec 1, 2026).
  It lists daily Belly LO and Freefly LO names plus SDAZ events.
- Lift ticket to full altitude: $38, or $37 cash (reported from https://www.skydiveaz.com/pricing/, not rechecked); $32 for Christmas Boogie registrants (read).

## Gear rental (Square 2, on site)

Square 2, 4850 N Taylor St, Suite 2, Eloy; (520) 466-9566; info@square2az.com.
From their rental sheet (read, Nov 29, 2026): full rig per day $125, half day after 1 pm $90, one jump $70, canopy only $70, accessories with a rig $5 each, items without a rig $15.
A license minimum, 220 lb max, first come first served, gear stays on the dropzone.

## Other references worth linking

- SDAZ Experienced Skydivers: https://www.skydiveaz.com/experienced-skydivers/
- SDAZ blog, "Visiting a new drop zone" (Nov 19, 2026): https://www.skydiveaz.com/blog/visiting-a-new-drop-zone/ (reported)
- SDAZ facilities: https://www.skydiveaz.com/facilities/ (reported)
- USPA, traveling with equipment: https://www.uspa.org/traveling-with-equipment (read)

## Access notes

- skydiveaz.com sometimes answers automated fetches with an empty HTTP 202; a headless browser rendered pages fine. If a page refuses, stop and ask Amelia rather than working around it.
- One SDAZ PDF, tracking-or-angle-flying-jumps.pdf, came back empty and was not read.
