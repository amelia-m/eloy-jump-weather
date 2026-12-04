# Does Skydive Arizona publish a wind limit? (lookup, 2026-11-30 US Central, 2026-12-01 UTC)

**Read this first (added 2026-12-02; nothing below was changed).** The "No" below is the finding of a search of the drop zone's website, most of it by keyword, with its on-site Daily Conditions board, its waiver and AXIS Flight School's own site not read (this file's own "Assumptions and deferrals"). It is not Skydive Arizona saying it posts no limit, and no page may say so on its strength: the config records it as `limits.noneFound`, with where was looked and where was not, and the check keeps that apart from `limits.nonePosted`, which needs the drop zone's own words.

A lookup by a research agent of the maintainer's coding agent (Anthropic's Claude Code), under a contract shown to her, at her word of 2026-11-30 ("dispatch an agent to search sdaz faqs etc"). The dispatching session read this file and checked its two main sources itself the same hour: the canopy-flight and landing-hazards PDFs, fetched and read, say what is quoted from them here.

## Answer in one paragraph

No. On the pages of www.skydiveaz.com opened today (55 addresses, including the eight policy PDFs linked from its licensed-jumper page, three site searches and two sitemaps), Skydive Arizona states no wind limit, wind hold or wind speed figure for students, tandems, licensed jumpers, events or any aircraft, in mph, knots or words such as "high winds". What it publishes about wind is direction and hazard guidance with no speed: which landing area to use, how landing direction is set, and where turbulence forms. The only rule tied to a wind condition is a jump-number rule, not a wind limit: under 100 jumps, land in the South Landing Area. For customers it says only that jumping is "weather dependent". Its one general statement on rules is that it adheres to the USPA Basic Safety Requirements, which is where the student figure would come from; the site does not repeat that figure and mentions no waiver. AXIS Flight School is a separate question and could not be determined: axis.tools (opened) states no wind limit, and www.axisflightschool.com is outside this session's allowed network, so its course pages were not read.

## What was read

All opened 2026-12-01 UTC. The Skydive Arizona pages answered a plain curl request with 200 from about 02:10 UTC (the earlier "Empty reply" did not recur); the fetch tool returned the home page but empty text for subpages. Method: the two key PDFs and the aircraft policies page body were read in full; every other page was fetched and its text searched for lines containing wind, gust, knot, kt, mph, turbulence, weather, limit, conditions, breeze or hold.

**Skydive Arizona policy documents (linked from https://www.skydiveaz.com/experienced-skydivers/)**

- https://www.skydiveaz.com/wp-content/uploads/2024/07/canopy-flight-policies.pdf ("Skydive Arizona Policy: Canopy Flight"). No wind speed anywhere. On wind: "You must have a minimum of 100 jumps to land in the North Landing Area." "Final approach is always parallel to the fence line and center line in either landing area." followed by "Forget about the wind" and, after a dash in the original, "think of landing on a runway, just like an airplane does." "Landing direction is established by the tetrahedrons. In a direct crosswind situation the first person to land sets the direction." "Anyone landing in the North Landing Area should consider the consequences of overshooting to the west on calm days or being caught too far down wind when winds are strong from the east or north." "Tandem canopies are exempt from the wind direction rule and always have the right of way."
- https://www.skydiveaz.com/wp-content/uploads/2024/07/known-landing-hazards.pdf ("Skydive Arizona: Known Landing Hazards"). Organised by wind direction, no speed figure. Under "With light or calm winds, or direct cross wind in the North Landing Area": "Because of the high risk and frequency of this problem, if you have less than 100 jumps you must land in the South Landing Area." Under south or southwest winds: "there can be heavy turbulence downwind of buildings and trees in both landing areas, especially the North Landing Area." and "This increases geometrically with wind speed." Under north winds: "Until you develop the skill to land in a strong crosswind, choose a landing area more appropriate to your experience level. One of the two areas is always better than the other on a windy day." Under northeast or east winds: "Inexperienced or visiting jumpers may want to watch a load or two before they jump to get an idea of the wind conditions."
- https://www.skydiveaz.com/wp-content/uploads/2024/07/wing-suit-jumps.pdf ("Skydive Arizona Policy: Wing Suits"). No figure: "There may be some days when conditions simply do not allow for wing suit jumps." and "Our DZSO can show you useful websites where you can find detailed wind information."
- https://www.skydiveaz.com/wp-content/uploads/2024/07/opening-high-exiting-low.pdf ("Low Passes Or High Openings"). Only: "We will try to put you upwind of the landing area."
- https://www.skydiveaz.com/wp-content/uploads/2024/07/Swoop-Pond-Requirements.pdf, .../tracking-or-angle-flying-jumps.pdf, .../camera-jumps.pdf, .../InternationalRigs.pdf (same folder). No line about wind or weather in any of the four.

**Skydive Arizona pages**

- https://www.skydiveaz.com/experienced-skydivers/ (licensed jumpers). "Skydive Arizona is a United States Parachute Association (USPA) Group Member. We adhere to all Federal Aviation Regulations and all USPA Basic Safety Requirements." "There are certain risks associated with skydiving, canopy flight, and with Skydive Arizona’s location & weather." No wind figure. Links the eight PDFs above and the aircraft policies page.
- https://www.skydiveaz.com/aircraft-policies/ (read in full). Seatbelts, doors, boarding, exit order, exit lights. Nothing on wind limits or aircraft wind policy. Nearest: "Check the jump-run direction and ground speed on the Daily Conditions board before boarding the tram so that you know how much exit separation to give."
- https://www.skydiveaz.com/tandem-skydiving/ (FAQ). "What happens if weather prevents us from jumping?" "Skydiving is weather dependent. If conditions prevent jumping, we will notify you as soon as possible and help you reschedule. If rescheduling is not possible, refunds are handled under the applicable policy." No wind figure.
- https://www.skydiveaz.com/pricing/ (FAQ). "We will notify you as soon as possible if conditions prevent jumping. Your reservation can be rescheduled. If rescheduling is not an option, our current policy provides a refund."
- https://www.skydiveaz.com/learn-to-skydive/ (student programme and FAQ). No wind limit or weather-hold answer. Only: "Because skydiving is weather-dependent and self-paced, others complete it over several weeks or months." It links USPA's SIM PDF (address seen, not opened).
- https://www.skydiveaz.com/why-choose-us/. "There is also a crew of safety officers who constantly monitor & communicate current weather conditions to the pilots."
- https://www.skydiveaz.com/event/christmas-boogie/. Nothing on wind or weather holds. Only: "enjoy beautiful blue skies and warm weather through the festive season".
- https://www.skydiveaz.com/event/night-jumps-4/. "Assuming favorable weather, for the night load to fly at least 15 people must be preregistered at Manifest before 3 PM on the day before the night jump." and a requirement to jump that day "to familiarize yourself with the prevailing wind conditions, landing area, potential outs, and obstacle fields". No figure.
- https://www.skydiveaz.com/event/11-way-hybrid-competition/. "*Weather/group performance dependent". No figure.
- https://www.skydiveaz.com/event/b-license-course-with-axis-flight-school-8/. Deposit terms only, nothing on wind.
- https://www.skydiveaz.com/blog/successful-skydiving-during-boogies/ (published 2021-01-01). "Give yourself enough time to check the Daily Conditions board on the Safety Kiosk before boarding the tram. This board tells you the winds, the jump-run direction, and the average jump-run speed." No limit.
- https://www.skydiveaz.com/blog/skydiving-in-fall/ (2026-08-23). "Skydiving remains weather-dependent throughout the year, so wind and other conditions can affect when aircraft fly on any given day." No figure.
- https://www.skydiveaz.com/blog/warm-weather-hazards/ (2021-07-10). Thermals and dust devils. Its one figure is a description, not a limit: "Dust devils have average internal wind speeds up to 34 mph".
- https://www.skydiveaz.com/blog/run-a-high-volume-drop-zone/ (2026-09-08). "the flight team studies the winds aloft. The jump run is calculated with freefall and canopy drift in mind". No limit.
- https://www.skydiveaz.com/gift-certificates/, https://www.skydiveaz.com/skydiving-phoenix/, https://www.skydiveaz.com/deals/. Weather can delay or reschedule a jump, no figure.
- Opened with no line on wind limits or weather holds: https://www.skydiveaz.com/ (home; "We’re jumping every day, weather permitting!"), /facilities/, /events/, /terms-conditions/, /coaching/, /about-us/, /spectators/, /learn-to-skydive/pricing/, /canopy-piloting-world-cup/, /uspa-nationals-2025/, /fai-world-championships-2026/, /military/, /load-organizers/, /teams/, /tandem-registration/, /asp-registration/, /skydiving-tucson/, /skydiving-scottsdale/, /contact/, /event/flight-1-101-course/2026-12-05/, /blog/visiting-a-new-drop-zone/, /blog/eloy-skydiving-guide/, /blog/b-license-courses-checking-the-box-vs-leveling-up/, /blog/how-high-do-you-skydive/, /blog/newsletter-skydivers-october-2026/ (all under https://www.skydiveaz.com).
- The site's own search, https://www.skydiveaz.com/?s=wind, ?s=winds and ?s=weather: no result titled as a wind or weather policy; the relevant hits are the blog posts above.
- https://www.skydiveaz.com/sitemap_index.xml and https://www.skydiveaz.com/page-sitemap.xml: 40 pages listed, none named FAQ, weather, safety or rules. https://www.skydiveaz.com/faq/ and /frequentlyaskedquestions redirect to the home page.

**AXIS (axis.tools, opened)**

- https://axis.tools/tool_Cond.php ("Conditions at Skydive Arizona", the page Skydive Arizona's own "Weather" menu item links to). Shows conditions, states no limit. "Wind gusts of less than 1.5mph above wind speed are displayed as 'insignificant'." "Do not use this page at all, if wind conditions are volatile." The ground and aloft figures load by script and were not seen.
- https://axis.tools/, tool_Risk.php, tool_Knowledge.php, tool_Calls.php, tool_Exit.php, tool_Down.php, tool_Wing.php: no wind limit for AXIS students or courses on any.

**USPA**

- https://www.uspa.org/uspa-news/eloy-hosts-a-traditional-drop-zone-christmas-boogie (USPA's report of a Christmas Boogie; it mentions plans for 2018). Nothing on wind or holds.
- https://www.uspa.org/dzs?pagesize=400 and https://www.uspa.org/DZLocator: both opened, but the listing is filled in by script and the Skydive Arizona entry was not in the served text. The listing was therefore not read.

## Known only from search summaries, unread

- A search summary of a Parachutist article, "Are These Winds OK to Jump In?" (https://parachutist.com/Article/donors-435), says Skydive Arizona has multiple landing areas and allows landings only in cardinal directions. The article was not opened (host not allowed). This agrees with the canopy flight policy read above, and is not a wind limit.
- Three web searches for a Skydive Arizona or AXIS wind limit returned no page of theirs stating one. The summaries offered other drop zones' figures and a general "14 mph" student figure attributed to USPA; none is Skydive Arizona's.

## Could not be opened

- https://www.axisflightschool.com/ and https://www.axisflightschool.com/uspa-b-license-training: host outside this session's allowed network (proxy 403 on connect; the fetch tool could not resolve it). AXIS's own course pages are unread.
- https://knowledge.axis.tools/topic_AXISarticles.php: same refusal.
- https://parachutist.com/Article/donors-435: same refusal.
- https://www.skydiveaz.com/post-sitemap.xml: answered 500, so the full list of blog posts was not read.
- USPA's listing entry for Skydive Arizona: no address for it found. A guessed address (https://www.uspa.org/dzdetails?accountnumber=190164) returned an empty details page and is not a reading.

## For a person with a browser

- https://www.axisflightschool.com/ and https://www.axisflightschool.com/uspa-b-license-training, and the school's course, FAQ and terms pages: whether AXIS states a wind limit for its students or courses.
- https://knowledge.axis.tools/topic_AXISarticles.php: AXIS's articles, for any on wind limits.
- https://www.uspa.org/DZLocator, searching for Skydive Arizona: what the listing says.
- https://axis.tools/tool_Cond.php in a browser: whether the loaded tables mark any wind value as over a limit.
- The Daily Conditions board on the Safety Kiosk at the drop zone, and a question to the DZSO or manifest (jump@skydiveaz.com, (520) 466-3753): whether a student or tandem wind limit is posted on site and whether the drop zone holds a USPA waiver. Nothing online answers either.

## Assumptions and deferrals

- "No" means no limit on the pages read, as served on 2026-12-01 UTC. Not read: 13 pages in the page sitemap that looked unrelated (lodging, blog index, careers, business partners, reviews, film office, saloon, gear store, privacy policy, checkout, tickets checkout, cart, thank-you), most individual event pages, the booking site (arizona.reservations.dizio.app), the online waiver, and blog posts the site's search did not return for "wind", "winds" or "weather".
- Most pages were searched by keyword, not read in full. A limit worded without wind, gust, knot, kt, mph, turbulence, weather, limit, conditions, breeze or hold would have been missed. The two key PDFs and the aircraft policies page were read whole.
- The eight policy PDFs sit in a 2024/07 upload folder and carry no date or revision in their text. Assumed current because the live licensed-jumper page links them; not confirmed.
- That Skydive Arizona's students fall under the USPA student figure is an inference from "We adhere to ... all USPA Basic Safety Requirements" and the absence of any waiver mention. The site does not say it, and whether a waiver exists was not checked.
- AXIS Flight School's wind policy is undetermined, not "none": its own site was not opened.
- Deferred: asking the drop zone or AXIS directly; reading the Parachutist article; the USPA listing.
