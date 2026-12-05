# The shape of a drop zone's config

Written 2026-12-02 for phase 1 of `docs/task-contract-dz-config.md` (lane A of `docs/dz-build-brief-2026-12-02.md`), and revised the same day after three reviews (lane E; `docs/reviews/2026-12-02-round-one-fixes.md` lists what changed and why): what a drop zone's config file holds, how one is chosen when the site is built, and what fails a build. The app reads the place, the stations, the links and the two addresses from the chosen config (`docs/dz-values-move-2026-12-02.md`). Every other constant under `src/config/` still holds LSPC's values, and a test holds LSPC's config equal to them until each is moved. So a build with another drop zone's config is still mostly LSPC's page, and is not to be shown to anyone as that drop zone's. If you are new to this work, `docs/dz-start-here.md` comes before this file.

## Where it is

| File | What it is |
|---|---|
| `src/config/dz/shape.ts` | The description of the shape. The TypeScript type `DzConfig`, the check `parseDzConfig` and the field list below are all made from it, so they cannot drift apart. Pure. |
| `src/config/dz/index.ts` | `DZ`, the config the build is for, and `DZ_PREVIEW`: values handed to it, with no file read (since the second fix pass, 2026-12-02). |
| `src/config/dz/load.ts` | How a config is chosen, found, read and checked, and the refusal of any config but LSPC's without `DZ_PREVIEW=1` (`dzBuild`). Node only; no app module imports it. |
| `src/config/dz/forNode.ts` | The first import of a script run under plain Node that reads the drop zone's values: it makes the choice and hands `DZ` its value. |
| `src/config/dz/preview.ts` | The line every page of a preview build carries, and the setting's name. |
| `src/config/dz/published.ts` | What the site is handed: the config without its notes, frozen. Imports nothing of the check, so none of it reaches a browser. |
| `src/config/dz/devWatch.ts` | Restarts the dev server when the chosen config is edited. |
| `src/config/dz/shapeDoc.ts`, `scripts/dzConfigShape.ts` | Write the field list into this file. Run `npx tsx scripts/dzConfigShape.ts` after changing the shape; a test fails until it is run. |
| `src/config/dz/lspc.json` | LSPC's config: every value the code holds today. |
| `src/config/dz/sdaz.json` | Skydive Arizona's, from its own pages and documents, the survey and the handoff. |
| `src/config/dz/blank.json` | The required fields and nothing else. A stand-in for tests, not a file to copy (below). |
| `tests/dzConfig.test.ts`, `tests/dzConfigRules.test.ts` | The check: one refusing case for each rule it holds. |
| `tests/dzConfigLoader.test.ts`, `tests/dzConfigBundle.test.ts` | How a file is found and read; what reaches the built site (it builds the site for each config and reads the script). |
| `tests/dzConfigLspc.test.ts`, `tests/dzConfigSdaz.test.ts`, `tests/dzConfigShapeDoc.test.ts` | LSPC's config against the app's constants; Skydive Arizona's against its sources, word for word, and clean of LSPC's values; this file's field list against the shape. |

## How a config is chosen

The environment variable `DZ_CONFIG` names it: a bare name is a file in `src/config/dz/` without its ending (`DZ_CONFIG=sdaz npm run build`), and anything with a slash or a `.json` ending is a path from the repository's root, or a full path. With none set the config is LSPC's, so today's build and deploy, which set nothing, are unchanged. The file is found from where the repository is, not from the folder a command was started in, so a test runner started by an editor reads the same file.

`vite.config.ts` reads and checks the chosen file as it loads, so a config at fault stops `npm run build`, `npm run dev` and `npm test`. The message names the file and **every** fault found, each with the path of its field, under a count, for example:

```
src/config/dz/mine.json: 3 faults in the config:
  site.timeZone: expected a zone by its region's name, as "America/Chicago", got a string ("EST")
  stations.reporting.name: missing, and required
  links[0].url: expected an https:// address with a host, got a string ("skydivelspc.com")
```

One fault is one line. Node prints its own stack under the message; the lines above it are the ones to read. The faults come in the order of the list below: within an object, a key the shape does not have, then the object's own fields, then `source` and `date`, then any rule across its fields. A rule across fields is run only where the fields it reads are of the right kind, so a wrong kind is reported once and not again as a broken rule.

A file saved by a Windows editor is read as it is: a byte-order mark at the head of a UTF-8 file and Windows line ends are both fine. A file saved as UTF-16 (Windows PowerShell 5's `>` writes that) is refused with a message that says so. A file that is not JSON is reported with the line and column the parser stopped at, and none of the file's text.

**Any config but LSPC's is refused unless `DZ_PREVIEW=1` is set** (since the second fix pass, 2026-12-02; `dzBuild` in `src/config/dz/load.ts`). The wind limits, the dated facts, the wording and what only LSPC has are still LSPC's in the code, so a page built for another drop zone states them as that drop zone's own. The refusal is the same for a build, the dev server, `npm test` and a script, and says: "DZ_CONFIG names src/config/dz/sdaz.json, and only src/config/dz/lspc.json can be built yet: the wind limits, the dated facts, the wording and what only LSPC has are not yet read from a config, so a page built for another drop zone states LSPC's limits and facts as that drop zone's own. To build it as a preview, which says so in a line at the head of every page, set DZ_PREVIEW=1." With the setting the build is a preview: every page carries one line at its head (`src/config/dz/preview.ts`; the wording is provisional and the maintainer's to change), the pages under `public/` included. LSPC's config is known by its place, `src/config/dz/lspc.json`; a copy of it elsewhere is another config. A config at fault is reported as that, never as a refusal.

The checked config reaches the code as two constants (`__DZ_CONFIG__` and `__DZ_PREVIEW__`, set by Vite's `define`) wherever Vite builds or serves it: the built site, the dev server, and `npm test`, since Vitest applies the same `define`; `vitest.live.config.ts` does the same for the live checks. So a site holds one drop zone's values and no other config's. A script run under plain Node (tsx) that reads the drop zone's values imports `src/config/dz/forNode.ts` before anything else, which makes the same choice through the same check and hands the code the same two values. `src/config/dz/index.ts` holds `DZ` and reads no file: until the second fix pass it read the file itself when nothing had been handed to it, so five modules under `src/domain/` read a file from disk as they loaded (`docs/reviews/2026-12-02-lane-d-fixes.md`). Code that is started with no config handed to it stops with a message that says so.

`DZ` is the file with every `note` taken out and then frozen (`published`), by either route: a note is for the reader of the file, so none can be printed by a card or published inside the site's script, and no code that reads the config can change it for the code that runs next. `readDzConfigFile` returns the file as written, notes and all, for a script that wants them. `tests/dzConfigBundle.test.ts` builds the site for each of the three configs and fails if the script holds a note, any of the check's own words, or a path into this repository from Skydive Arizona's config.

The dev server restarts when the chosen config is edited. A running `npm run test:watch` does not: stop it and start it again after editing a config.

Checked 2026-12-02 by lane A, each by a build into a scratch folder: a config with one fault stopped `npm run build` with exit 1 and the field's path; a name with no file exited 1 naming the file; and with a line added to `src/main.tsx` for one build to print `DZ.site.name`, and `DZ_CONFIG=sdaz`, the built script held Skydive Arizona's name and station, no note, nothing of the other two configs, and none of the code that reads a file. Since the first move the three builds differ, and the test above holds the same things on every run.

## Rules every part follows

- **Who said so, and when, are fields.** JSON takes no comments, so on the maintainer's word of 2026-11-30 a value that came from someone carries `source` and `date` beside it, which the page may print as it prints a dated drop-zone fact today. `url` links the source where it has an address. `caveat` is what a reader should know before relying on the value, and the page may print that too. Any object may carry a `note`, which the app never shows: it is for the reader of the file, and long reasoning stays in `docs/` with the note pointing to it.
- **What a page may print is written for its reader.** A `source` or a `caveat` names no file of the repository and uses no word of the people building the page ("provisional", "the brief"): those go in a `note`. Who "the maintainer" is depends on whose page it is, so a config for a page that is not the drop zone's own says "this page's maintainer". A drop zone's own operator filling in their own config writes their role, not a name ("the drop zone's safety officer"): no private person's name goes in a config.
- **`date` is the day a thing was said or read, on the writer's own calendar.** It is not the date of a document: a rule read today in a document from 2014 would print as today's. Where a document's own date is known it goes in `documentDate`, beside the quotation, and a `caveat` says how it is known. The check refuses a `date` that has not come yet anywhere on Earth, and holds no earliest day.
- **Any object may carry those five fields.** The list below names `source` and `date` only where they are required: on a value that is a fact about the place (marked "with `source` and `date`"). Elsewhere they are optional, but come together: a `source` with no `date`, or the reverse, fails. A `caveat` or a `url` with neither fails too, since a caveat is printed with who said it.
- **An absent part is left out.** An empty string, a string of spaces, an empty list and an object with none of its own fields in it all fail, so "not given" has one spelling and no card prints a blank where a value should be. `null` fails too.
- **A key the shape does not have fails**, with its path. In a hand-edited file a misspelt optional field would otherwise be dropped in silence, and the page would say the value was never given. A name every object inherits (`constructor`, `toString`) is no field either.
- **A string is one line of plain text.** A line break, a tab, or a character that cannot be seen (a zero-width space) fails, as does a space at either end.
- **A date is a real day as YYYY-MM-DD.** A time zone is an IANA region name spelt as the list spells it ("America/Phoenix"; not "EST", not an offset, not another letter case, each of which this runtime takes and a browser may not). An address is `https://` with a host and no sign-in in it. An identifier of a station or a field is three or four capital letters and digits, and an IEM network is capitals, digits and underscores, since both go into the address a feed is asked at. A latitude is within 90 and a longitude within 180; an elevation is on the planet. A reference point at latitude 0 and longitude 0, which is what two empty values become, fails; no other point does. A bound is only ever what a figure of that kind can be, never a limit of the app's own: the check does not refuse a positive longitude, a station far from the point, or a very high exit, each of which some real drop zone has or could have.
- **A quotation of a drop zone's words is short:** at most 400 characters an item (`QUOTE_MAX_CHARS`). The governing rule lets a page carry "a short attributed quotation of a rule" and nothing else of a drop zone's pages, and this figure is what makes "short" something a check can hold. It is this check's own figure and the maintainer's to change.
- **Nothing is listed twice:** a station in the nearby list or the TAF chain, a feed, an aircraft type, a landing area's name, a link's address, a tier's id, a research page, a chart row, a hazard's heading.

Rules across fields, each failing with the path of the field at fault:

- The reporting station lists at least one feed. A feed is `iem` or `nws`; `network` is required for `iem` and refused for `nws`; the `nws` feed's id is the station's own.
- With `stations.nearby` given, the reporting station is among its stations, and where the reporting station has an IEM feed, the nearby network is that feed's network and the station's entry carries that feed's id.
- With more than one landing area, each has a name.
- `usual`, `hopAndPop` and `windsTableFold` are not above `highest`, and `hopAndPop` is not above `usual`, where both are given.
- A jump-run airspeed's `highKt` is not below its `lowKt`.
- `limits` holds one of `windTiers`, `nonePosted` and `noneFound`. In `windTiers`, whom the tiers bind is said once: on the policy, or on every tier.
- Each student canopy size is a row of the chart. A comparison's last day is not before its first. A relay's address does not end in a slash.
- A comparison's `station` is the config's reporting station. The maintainer's rule of 2026-11-30 is that a page prints a comparison only from that drop zone's own run, never LSPC's figures borrowed. The check can hold only the station a figure set names: one copied in with its station left as it was fails, and one copied in with the station retyped cannot be told from a real run.

What the check cannot hold, and nobody should take it to: that a coordinate is the right place, that a figure is in feet and not metres, that a quotation is what the source says (Skydive Arizona's are held word for word by its own test), or that a link leads where its label says.

## What a missing part means

**Read each line below as what the shape means, not as what a page does today** (added 2026-12-02 after the naive review of the first move, which found the list read as done). Built so far: the lines on `site.landingAreas`, `site.gpsPoint`, `stations.reporting.reportInterval`, `stations.taf`, `page.url` and `page.repoUrl`. Not built, so a preview build still shows LSPC's in their place: `limits` (the page offers LSPC's waiver tiers), an aircraft's `jumpRunAirspeed` (the box opens on LSPC's 75 kt), `page.disclaimerNames` (the banner names LSPC) and `extras` other than the count address, the two comparisons' presence and the research pages' list, which the second fix pass reads.

The shape says what a config may leave out. What a card prints in its place is the later phases' work, from the table "What a blank config shows" in `docs/dz-template-plan.md`; for the place, the stations, the links and the addresses it is done, and `docs/dz-values-move-2026-12-02.md`, "What a missing part shows", has each line. Where the meaning of an absence had to be settled to write the shape, it is in the field's own line below, and these are the ones that carry weight:

- **No `site.landingAreas`:** the reference point is the one landing area. LSPC's config leaves the list out for that reason, so its landing area is written once. **With a list**, the reference point is only where the page reads its data: a drop zone with two areas, one of them on the reference point, lists both.
- **A landing area with no `rules`, beside one that has them:** not settled, and not something a page may leave to read as "no rule here". Skydive Arizona's three each carry the rules its map gives them. What a page prints for an area whose source gives none is for the move that draws the pins (`docs/open-questions.md`, the walk's question 4).
- **No `site.gpsPoint`:** the jump-run image is centred on the reference point and says so.
- **No `limits`:** the page holds nothing on this drop zone's wind policy, and says that, never that there is none. **`limits.noneFound`:** a search found none; a card may say where was looked, when, and where was not. **`limits.nonePosted`:** the drop zone's own quoted word that it posts none, which is the only thing that lets a card say so.
- **No `stations.reporting.reportInterval`:** the page cannot say when a report is overdue, and says that. Given, it says from what it was measured and over how long (`source`), and a `caveat` where that was a short while: the template plan asks for thirty days, nothing here measures that, and the setup lookup counts two.
- **No `stations.taf`:** no TAF is in reach.
- **An aircraft with no `jumpRunAirspeed`:** the airspeed box opens empty and says why.
- **No `page.url` or `page.repoUrl`:** left out until the instance is deployed; the Share page and the citations page say the address is not set.
- **No `page.disclaimerNames`:** the banner names the short name, then the name.
- **No `extras`, or a part of it left out:** that card, note or page is not built.

## The three configs

**LSPC's** holds every value read from the code as it stood on 2026-12-02. `tests/dzConfigLspc.test.ts` imports the config and the app's constants and holds them equal; for a value the code types into a component and exports nowhere (the page heading, the exit altitudes, the aircraft's short name, the gust wording), it renders the component and reads the value off the page. The values the app now reads from the config (the place, the stations, the links, the two addresses) are held instead to the values written in that test, since a constant made from the file would agree with the file whatever it said. Five more are held to a value written in the test and not to the app, because the app exports nothing to compare with: the order of the two feeds, that the tiers bind students, the tiers' unit, the research pages' ids, and that there is one aircraft. Its last test changes every value of the config in turn, and takes every part away, and wants some check to fail each time. Twenty-three values slip through: the shape's version number, and a `source` or a `date` no card prints (ten the code held in a comment, twelve on the six links). They are a written list in that file (`NOT_HELD`), which the test holds to exactly what slips.

**Skydive Arizona's** holds what was read at its sources, each with where and when. Read on 2026-12-02 by plain curl from `www.skydiveaz.com`: the map on the first page of its canopy-flight policy, whose lettering gives each of the three landing areas its rules; its Known Landing Hazards document, whose five headings and seven sentences labelled "RISK:" are quoted; its Aircraft Policies, tandem and Christmas Boogie pages, for the aircraft and the highest exit. Read the same day from `api.weather.gov` and IEM's `AZ_ASOS` list: the stations' names, positions and elevations, the forecast grid cell (PSR 174,27) and the radar. `tests/dzConfigSdaz.test.ts` holds each quotation word for word, each area's name to its own coordinates and its side of the reference point, each station to its distance from the reference point (KP08 12.7 mi NE; the TAF stations 35.0, 50.2 and 59.7 mi), and each caveat a reader needs to a printable field.

What the dispatching session chose and the maintainer has not yet carries a `note` that opens `provisional, not yet the maintainer's choice`, so one search finds them all, and a test holds the list to exactly these five: KP08 as the reporting station, KCGZ named second, the TAF chain, the hazards as a standing note, and no pin for the swoop pond. The reference point and the three pins are hers (2026-11-30) and the highest exit is the drop zone's own figure, so none of those is marked. No wind limit is recorded as `limits.noneFound`: the drop zone's website was searched on 2026-11-30 and 2026-12-01, and its on-site board and its waiver were not read.

**The blank one** holds the required fields and nothing else, not even a note, and a test fails if an optional field appears in it or a required one is taken away. It is a stand-in for walking the cards against a sparse config, not a drop zone and **not a file to copy**: its name is made up ("Sample Drop Zone"), and its point and station are LSPC's, the ones the app's fixtures were recorded at, so the later phases can render it on the fixtures that exist. Copied with only the name changed it would report Nebraska's wind under the new name, and the check would pass. There is no starter file for a new drop zone yet; whether "blank" should mean "no place set" is on the maintainer's list.

## Fields

"Scope row" is the row of the contract's scope the field serves (`docs/task-contract-dz-config.md`, "Scope"): 1 the place, 2 the stations, 3 how it jumps, 4 its own limits and facts, 5 its links, 6 its words, 7 what only some drop zones have. `[]` marks a list's items. "Required" is within the part the field belongs to: `site.airport.id` is required of a config that gives `site.airport`, which is itself optional. The five fields any object may carry are not repeated on every row.

<!-- fields: written by scripts/dzConfigShape.ts, do not edit by hand -->

| Field | Type | Required | Scope row | What it is |
|---|---|---|---|---|
| `schema` | 1 | yes | all | The version of this shape the file was written to. |
| `site` | object | yes | 1 | The place (scope row 1). |
| `site.name` | string | yes | 1 | The drop zone’s name, as the page header prints it. |
| `site.shortName` | string | no | 1 | The word a flag or a note uses for the drop zone ("LSPC"). Without it the page says "this drop zone". |
| `site.town` | string | no | 1 | Town and state, as the header prints them. |
| `site.airport` | object | no | 1 | The field’s own identifier, where it has one. |
| `site.airport.id` | string (three or four capital letters and digits) | yes | 1 | The FAA’s identifier for the field, typed from the FAA’s own lookup and never from a listing. |
| `site.airport.use` | "private" or "public" | yes | 1 | Private-use (no Chart Supplement entry of its own) or public. |
| `site.timeZone` | IANA time zone | yes | 1 | The zone local days and the sun card are worked in, by its region’s name. One with no daylight saving is fine. |
| `site.referencePoint` | object | yes | 1 | The one point the forecasts, the distances and the elevation are read at. |
| `site.referencePoint.lat` | number, -90 to 90 | yes | 1 | Latitude, decimal degrees north. |
| `site.referencePoint.lon` | number, -180 to 180 | yes | 1 | Longitude, decimal degrees east (negative in the United States). |
| `site.referencePoint.elevation` | object | yes | 1 | The field elevation every above-ground figure and density altitude rest on. |
| `site.referencePoint.elevation.ft` | whole number (ft above mean sea level), -1500 to 29100 | yes | 1 | The elevation. |
| `site.landingAreas` | list of objects | no | 1 | Every landing area as a named pin, where the drop zone has more than one or lands away from the reference point. Once a list is given the reference point is only where the page reads its data, so an area that sits on that point is listed too. Left out, the reference point is the one landing area. |
| `site.landingAreas[].name` | string | no | 1 | The drop zone’s own name for it. Required when there is more than one, and no two the same. |
| `site.landingAreas[].lat` | number, -90 to 90 | yes | 1 | Latitude, decimal degrees north. |
| `site.landingAreas[].lon` | number, -180 to 180 | yes | 1 | Longitude, decimal degrees east (negative in the United States). |
| `site.landingAreas[].rules` | object, with `source` and `date` | no | 1 | The drop zone’s own rules for landing there, in its words: who may, in which direction, under what limit. Printed beside the pin, so an area is never drawn as one any visitor may plan on. Where the source gives rules for several areas, each area carries its own: one pin with a rule makes the pins beside it read as having none. |
| `site.landingAreas[].rules.source` | string | yes | 1 | Who or what the value came from. |
| `site.landingAreas[].rules.date` | date (YYYY-MM-DD) | yes | 1 | The day it was said or read. |
| `site.landingAreas[].rules.quotes` | list of string, at most 400 characters | yes | 1 | The rules, each in the drop zone’s own words, a line of the source to an item. |
| `site.landingAreas[].rules.url` | URL (https) | yes | 1 | The drop zone’s page or document the words are on. |
| `site.landingAreas[].rules.documentDate` | date (YYYY-MM-DD) | no | 1 | The day the document itself was made or last revised, where that is known. `date` is only the day it was read, and a rule from 2014 printed with the day someone looked would read as current. |
| `site.gpsPoint` | object, with `source` and `date` | no | 1 | The point a jump run is flown on, where the drop zone has one. Left out, the jump-run image is centred on the reference point and says so. |
| `site.gpsPoint.source` | string | yes | 1 | Who or what the value came from. |
| `site.gpsPoint.date` | date (YYYY-MM-DD) | yes | 1 | The day it was said or read. |
| `site.gpsPoint.lat` | number, -90 to 90 | yes | 1 | Latitude, decimal degrees north. |
| `site.gpsPoint.lon` | number, -180 to 180 | yes | 1 | Longitude, decimal degrees east (negative in the United States). |
| `stations` | object | yes | 2 | The stations (scope row 2). |
| `stations.reporting` | object | yes | 2 | The station whose reports the cards and the flags read. |
| `stations.reporting.id` | string (three or four capital letters and digits) | yes | 2 | Its identifier, as its METAR gives it. |
| `stations.reporting.name` | string | yes | 2 | Its name, as the Current conditions card spells it out. |
| `stations.reporting.lat` | number, -90 to 90 | yes | 2 | Latitude, decimal degrees north. |
| `stations.reporting.lon` | number, -180 to 180 | yes | 2 | Longitude, decimal degrees east (negative in the United States). |
| `stations.reporting.elevationFt` | whole number (ft above mean sea level), -1500 to 29100 | yes | 2 | Its elevation. Where two lists give two figures, say which was taken in `source`. |
| `stations.reporting.feeds` | list of objects | yes | 2 | The feeds that serve its reports. Both are asked and the newer report wins, a tie going to IEM, so the order they are listed in changes nothing. A station only one feed serves lists that one. |
| `stations.reporting.feeds[].feed` | "iem" or "nws" | yes | 2 | The Iowa Environmental Mesonet, or api.weather.gov asked for the station by name. |
| `stations.reporting.feeds[].id` | string (three or four capital letters and digits) | yes | 2 | The identifier that feed serves the station under: on api.weather.gov the station’s own, on IEM in the lower 48 the identifier without its K. |
| `stations.reporting.feeds[].network` | string (capital letters, digits and underscores, as NE_ASOS) | no | 2 | IEM’s network for the station, such as NE_ASOS. Required for "iem", and only there. |
| `stations.reporting.reportInterval` | object, with `source` and `date` | no | 2 | How often it usually reports: measured, never assumed, so it says from what and over how long in `source`, and in `caveat` when that was a short while. Left out, the page says it cannot tell when a report is overdue. |
| `stations.reporting.reportInterval.source` | string | yes | 2 | Who or what the value came from. |
| `stations.reporting.reportInterval.date` | date (YYYY-MM-DD) | yes | 2 | The day it was said or read. |
| `stations.reporting.reportInterval.minutes` | whole number (minutes), 1 or more | yes | 2 | The usual gap between reports. |
| `stations.nearby` | object | no | 2 | The stations the Nearby METARs card lists, the reporting station among them. |
| `stations.nearby.iemNetwork` | string (capital letters, digits and underscores, as NE_ASOS) | yes | 2 | The one IEM network a single request reads them all from. |
| `stations.nearby.stations` | list of objects | yes | 2 | The stations, in the order the card lists them, none twice. |
| `stations.nearby.stations[].id` | string (three or four capital letters and digits) | yes | 2 | Its identifier. |
| `stations.nearby.stations[].iemId` | string (three or four capital letters and digits) | yes | 2 | IEM’s identifier for it. |
| `stations.nearby.stations[].name` | string | yes | 2 | Its name, short, as the card prints it. |
| `stations.taf` | object | no | 2 | The TAF chain. Left out where no TAF is in reach. |
| `stations.taf.stations` | list of objects | yes | 2 | The stations, nearest or preferred first, none twice: the card reads the first whose TAF is current. |
| `stations.taf.stations[].id` | string (three or four capital letters and digits) | yes | 2 | Its identifier. |
| `stations.taf.stations[].name` | string | yes | 2 | Its name, as the TAF card prints it. |
| `stations.taf.stations[].lat` | number, -90 to 90 | yes | 2 | Latitude, decimal degrees north. |
| `stations.taf.stations[].lon` | number, -180 to 180 | yes | 2 | Longitude, decimal degrees east (negative in the United States). |
| `stations.taf.stations[].nwsProductLocation` | string (three or four capital letters and digits) | yes | 2 | The NWS text-product location code (the identifier without its K). |
| `stations.radar` | object | no | 2 | The NWS radar whose loop the Radar card shows. |
| `stations.radar.id` | string (three or four capital letters and digits) | yes | 2 | The radar’s identifier, such as KOAX. |
| `stations.radar.name` | string | yes | 2 | Its name. |
| `stations.radar.lat` | number, -90 to 90 | yes | 2 | Latitude, decimal degrees north. |
| `stations.radar.lon` | number, -180 to 180 | yes | 2 | Longitude, decimal degrees east (negative in the United States). |
| `jumping` | object | no | 3 | How it jumps (scope row 3). |
| `jumping.exitAltitudes` | object | no | 3 | Exit altitudes, each only where the drop zone has given it. A card that needs one that is not given says so. |
| `jumping.exitAltitudes.highest` | object | no | 3 | The highest exit: the top of the exit options and of the winds table. |
| `jumping.exitAltitudes.highest.ftAgl` | whole number (ft above ground level), 1 or more | yes | 3 | The altitude. |
| `jumping.exitAltitudes.usual` | object | no | 3 | The usual full-altitude exit: what the Drift card’s exit box opens on. |
| `jumping.exitAltitudes.usual.ftAgl` | whole number (ft above ground level), 1 or more | yes | 3 | The altitude. |
| `jumping.exitAltitudes.hopAndPop` | object | no | 3 | The usual hop-and-pop exit: not above the usual exit. |
| `jumping.exitAltitudes.hopAndPop.ftAgl` | whole number (ft above ground level), 1 or more | yes | 3 | The altitude. |
| `jumping.exitAltitudes.windsTableFold` | object | no | 3 | The altitude the folded winds table shows rows up to. Left out, the usual exit. |
| `jumping.exitAltitudes.windsTableFold.ftAgl` | whole number (ft above ground level), 1 or more | yes | 3 | The altitude. |
| `jumping.aircraft` | list of objects | no | 3 | Its aircraft, each type once. Left out, a card says "Jump plane". |
| `jumping.aircraft[].type` | string | yes | 3 | The type, as a sentence names it ("Cessna 182"). |
| `jumping.aircraft[].shortType` | string | no | 3 | The type as a card’s subtitle abbreviates it ("C-182"). |
| `jumping.aircraft[].jumpRunAirspeed` | object, with `source` and `date` | no | 3 | The indicated airspeed it flies on jump run, only where the drop zone has given one. Left out, the airspeed box opens empty and says why. |
| `jumping.aircraft[].jumpRunAirspeed.source` | string | yes | 3 | Who or what the value came from. |
| `jumping.aircraft[].jumpRunAirspeed.date` | date (YYYY-MM-DD) | yes | 3 | The day it was said or read. |
| `jumping.aircraft[].jumpRunAirspeed.lowKt` | number (kt indicated), 1 or more | yes | 3 | The figure, or the low end of a range: what the box opens on. |
| `jumping.aircraft[].jumpRunAirspeed.highKt` | number (kt indicated), 1 or more | no | 3 | The high end, where a range was given. |
| `limits` | object | no | 4 | Its own wind limits (scope row 4): posted tiers, the drop zone’s word that it posts none, or a search that found none, and one of the three at most. Left out, the page holds nothing on this drop zone’s wind policy and says so. |
| `limits.windTiers` | object | no | 4 | Posted wind-limit tiers, as transcribed from the drop zone’s own policy. |
| `limits.windTiers.label` | string | yes | 4 | What the profile selector calls the policy ("LSPC waiver"). |
| `limits.windTiers.unit` | "mph" or "kt" | yes | 4 | The unit the policy posts its figures in. A tier holds each figure as posted, never converted. |
| `limits.windTiers.binds` | "student" or "licensed" | no | 4 | Whom every tier binds, where the policy binds one group. Left out, each tier says whom it binds. |
| `limits.windTiers.gustWording` | string | no | 4 | The policy’s own words on how a gust is measured, printed after a gust ceiling. |
| `limits.windTiers.approvalRule` | string | no | 4 | The policy’s rule on who approves an excursion, as the guidance prints it. |
| `limits.windTiers.tiers` | list of objects | yes | 4 | The tiers, in the order the selector offers them. |
| `limits.windTiers.tiers[].id` | string (letters, digits and : + . _ - with no space) | yes | 4 | The tier’s id in browser storage and in a profile id, such as "waiver:0-5". Unique. |
| `limits.windTiers.tiers[].label` | string | yes | 4 | The tier as the sign names it ("0–5 jumps"). |
| `limits.windTiers.tiers[].binds` | "student" or "licensed" | no | 4 | Whom this tier binds, in a policy with tiers for students and for licensed jumpers. |
| `limits.windTiers.tiers[].wind` | number, 0 or more | yes | 4 | The tier’s maximum wind as posted, in the policy’s unit. |
| `limits.windTiers.tiers[].gust` | number, 0 or more | no | 4 | The tier’s gust ceiling as posted, in the policy’s unit, where it has one. |
| `limits.windTiers.citation` | object, with `source` and `date` | yes | 4 | The policy the tiers were read from: a document, or a sign at the drop zone. |
| `limits.windTiers.citation.source` | string | yes | 4 | Who or what the value came from. |
| `limits.windTiers.citation.date` | date (YYYY-MM-DD) | yes | 4 | The day it was said or read. |
| `limits.windTiers.citation.ref` | string | yes | 4 | What the policy is and where it is posted, as the citation prints it. |
| `limits.windTiers.citation.url` | URL (https) | no | 4 | Where it can be opened. Left out for a sign or a sheet with no address of its own. |
| `limits.windTiers.signPhoto` | object | no | 4 | A photo of the posted sign, served with the site. |
| `limits.windTiers.signPhoto.file` | string (a file’s name with no folder in it) | yes | 4 | Its file name under public/. |
| `limits.nonePosted` | object, with `source` and `date` | no | 4 | The drop zone’s own word that it posts no wind limit, quoted. Only with this may a card say the drop zone says it has none. That a search found none is `noneFound`, never this. |
| `limits.nonePosted.source` | string | yes | 4 | Who or what the value came from. |
| `limits.nonePosted.date` | date (YYYY-MM-DD) | yes | 4 | The day it was said or read. |
| `limits.nonePosted.quote` | string, at most 400 characters | yes | 4 | The drop zone’s words, as said or written. |
| `limits.noneFound` | object, with `source` and `date` | no | 4 | That a search found no posted wind limit: the searcher’s finding, not the drop zone’s word. A card may say only where was looked, when, and where was not, and never that the drop zone has none: an unread sign may post one. |
| `limits.noneFound.source` | string | yes | 4 | Who or what the value came from. |
| `limits.noneFound.date` | date (YYYY-MM-DD) | yes | 4 | The day it was said or read. |
| `limits.noneFound.searched` | string | yes | 4 | Where was looked, in full: which site, pages or documents. |
| `limits.noneFound.notSearched` | string | yes | 4 | Where a limit could be posted and nobody looked: a board at the drop zone, a waiver, a briefing. |
| `facts` | object | no | 4 | The dated facts about the drop zone that cards print beside a published figure (scope row 4). |
| `facts.studentRoundReserve` | object, with `source` and `date` | no | 4 | Whether any student rig carries a round reserve: what BSR 2-1 H’s second figure turns on. |
| `facts.studentRoundReserve.source` | string | yes | 4 | Who or what the value came from. |
| `facts.studentRoundReserve.date` | date (YYYY-MM-DD) | yes | 4 | The day it was said or read. |
| `facts.studentRoundReserve.claim` | string | yes | 4 | The fact, as the clause a card completes: lower case first, no full stop. |
| `facts.hopAndPop` | object, with `source` and `date` | no | 4 | Where a hop-and-pop exits against 10,000 ft MSL: which row of 14 CFR 105.17 it is in. |
| `facts.hopAndPop.source` | string | yes | 4 | Who or what the value came from. |
| `facts.hopAndPop.date` | date (YYYY-MM-DD) | yes | 4 | The day it was said or read. |
| `facts.hopAndPop.claim` | string | yes | 4 | The fact, as the clause a card completes: lower case first, no full stop. |
| `hazards` | object, with `source` and `date` | no | 4 | The drop zone’s own landing hazards, as a standing note with every case in view (scope row 4). The cases are the source’s words and carry no bearing: the reader matches them to the observed wind, since a note that appeared by direction would need a figure nobody published. |
| `hazards.source` | string | yes | 4 | Who or what the value came from. |
| `hazards.date` | date (YYYY-MM-DD) | yes | 4 | The day it was said or read. |
| `hazards.url` | URL (https) | yes | 4 | The drop zone’s document the cases are quoted from. |
| `hazards.documentDate` | date (YYYY-MM-DD) | no | 4 | The day the document itself was made or last revised, where that is known. `date` is only the day it was read, and a rule from 2014 printed with the day someone looked would read as current. |
| `hazards.cases` | list of objects | yes | 4 | Every case the document lists, in its order. |
| `hazards.cases[].heading` | string, at most 400 characters | yes | 4 | The case as the document heads it, in its own words. |
| `hazards.cases[].risks` | list of string, at most 400 characters | yes | 4 | What the document gives as the risk under that heading, every one it gives. A heading alone names a wind and a landing area and no hazard, and reads as where to land. |
| `links` | list of objects | no | 5 | The "At the DZ" list (scope row 5): links only, each once, nothing copied from the pages. |
| `links[].label` | string | yes | 5 | The link’s own words. |
| `links[].url` | URL (https) | yes | 5 | The address. |
| `links[].about` | string | no | 5 | What it is, where the label does not say. |
| `links[].show` | "dashboard" | no | 5 | Where else the link is shown: "dashboard" puts it under the dashboard’s header too, on every tab, for a page a jumper opens in a hurry (a load board). Left out, it is on the About page only. |
| `nearby` | list of objects | no | 5 | The "Near the DZ" list: places in town a visiting jumper looks for (a grocery store, a pharmacy), each with the point the page measures its straight-line distance from the drop zone to. Links and a distance only, nothing copied from the pages. |
| `nearby[].label` | string | yes | 5 | Its name, as its own page or listing gives it. |
| `nearby[].url` | URL (https) | yes | 5 | The address of its own page, or of the listing that names it. |
| `nearby[].about` | string | no | 5 | What it is, where the label does not say. |
| `nearby[].lat` | number, -90 to 90 | yes | 5 | Latitude, decimal degrees north. |
| `nearby[].lon` | number, -180 to 180 | yes | 5 | Longitude, decimal degrees east (negative in the United States). |
| `nearby[].road` | object | no | 5 | The drive from the drop zone, as a road router worked it out once: its source names the router and its road data, its date the day. |
| `nearby[].road.mi` | number (mi), 0 to 500 | yes | 5 | Driving distance from the drop zone, in statute miles. |
| `page` | object | no | 6 | Its words (scope row 6). |
| `page.title` | string | no | 6 | The browser tab’s title. |
| `page.heading` | string | no | 6 | The page’s main heading. |
| `page.description` | string | no | 6 | The description a search result or a shared link shows. |
| `page.disclaimerNames` | string | no | 6 | Whom, beside USPA, the banner says has not endorsed the page. Left out, the short name, then the name. |
| `page.beta` | string | no | 6 | A temporary notice above everything on every page, while the instance is new ("In beta: ..."). Left out, none. |
| `page.statement` | string | no | 6 | A statement at the head of every page, in bold and in view in both forms of the banner: for another drop zone, that the page is not its own. Left out, none. |
| `page.url` | URL (https) | no | 6 | The deployed page’s address: what the Share page prints and encodes, and the one host page views are counted on. Left out until the instance is deployed. |
| `page.qrRows` | list of string | no | 6 | The Share page’s QR code for `url` plus `?ref=qr`, row by row, as scripts/shareQr.ts writes it: never by hand. Kept here so a build carries its own code and no other drop zone’s; the build stops when the rows are not the code of its address. Left out, the Share page prints the address and draws no code. |
| `page.repoUrl` | URL (https) | no | 6 | Where the instance’s source lives: where the citations page sends a reviewer’s answers. |
| `page.storagePrefix` | string | no | 6 | The prefix of the page’s keys in browser storage, so two instances under one address do not share settings. |
| `extras` | object | no | 7 | What only some drop zones have (scope row 7). Each part left out is a card, a note or a page the build leaves out. |
| `extras.canopy` | object | no | 7 | The student canopies behind the Wing loading card. |
| `extras.canopy.maker` | string | yes | 7 | Who makes the canopy. |
| `extras.canopy.model` | string | yes | 7 | The model the drop zone’s student rigs carry. |
| `extras.canopy.chart` | object | yes | 7 | The maker’s wing-loading chart for the model. |
| `extras.canopy.chart.citation` | object, with `source` and `date` | yes | 7 | Where the chart is published. |
| `extras.canopy.chart.citation.source` | string | yes | 7 | Who or what the value came from. |
| `extras.canopy.chart.citation.date` | date (YYYY-MM-DD) | yes | 7 | The day it was said or read. |
| `extras.canopy.chart.citation.ref` | string | yes | 7 | What the document says, or which part of it, as the citation prints it. |
| `extras.canopy.chart.citation.url` | URL (https) | yes | 7 | Where the document can be opened. |
| `extras.canopy.chart.rows` | list of objects | yes | 7 | The chart’s rows, each size once. |
| `extras.canopy.chart.rows[].areaSqFt` | number (sq ft), 1 or more | yes | 7 | Canopy area. |
| `extras.canopy.chart.rows[].maxExit` | object | yes | 7 | Maximum exit weight per skill set. |
| `extras.canopy.chart.rows[].maxExit.student` | pair of numbers | yes | 7 | Maximum exit weight as the chart prints it, pounds then kilograms. |
| `extras.canopy.chart.rows[].maxExit.novice` | pair of numbers | yes | 7 | Maximum exit weight as the chart prints it, pounds then kilograms. |
| `extras.canopy.chart.rows[].maxExit.intermediate` | pair of numbers | yes | 7 | Maximum exit weight as the chart prints it, pounds then kilograms. |
| `extras.canopy.chart.rows[].maxExit.advanced` | pair of numbers | yes | 7 | Maximum exit weight as the chart prints it, pounds then kilograms. |
| `extras.canopy.chart.rows[].maxExit.expert` | pair of numbers | yes | 7 | Maximum exit weight as the chart prints it, pounds then kilograms. |
| `extras.canopy.chart.rows[].maxExit.max` | pair of numbers | yes | 7 | Maximum exit weight as the chart prints it, pounds then kilograms. |
| `extras.canopy.studentSizes` | object, with `source` and `date` | yes | 7 | Which sizes the student rigs carry. |
| `extras.canopy.studentSizes.source` | string | yes | 7 | Who or what the value came from. |
| `extras.canopy.studentSizes.date` | date (YYYY-MM-DD) | yes | 7 | The day it was said or read. |
| `extras.canopy.studentSizes.sqFt` | list of number (sq ft), 1 or more | yes | 7 | The sizes, each a row of the chart. |
| `extras.canopy.rigWeight` | object, with `source` and `date` | yes | 7 | The gear weight added to body weight for exit weight. |
| `extras.canopy.rigWeight.source` | string | yes | 7 | Who or what the value came from. |
| `extras.canopy.rigWeight.date` | date (YYYY-MM-DD) | yes | 7 | The day it was said or read. |
| `extras.canopy.rigWeight.lb` | number (lb), 0 or more | yes | 7 | The weight. |
| `extras.comparisons` | object | no | 7 | Figures from this drop zone’s own runs of the comparison scripts against its reporting station. Never another station’s. |
| `extras.comparisons.forecastGust` | object, with `source` and `date` | no | 7 | The NWS forecast gust against the station’s reports, for the note behind the Wind card’s fold. |
| `extras.comparisons.forecastGust.source` | string | yes | 7 | Who or what the value came from. |
| `extras.comparisons.forecastGust.date` | date (YYYY-MM-DD) | yes | 7 | The day it was said or read. |
| `extras.comparisons.forecastGust.station` | string (three or four capital letters and digits) | yes | 7 | The station compared against: the reporting station. |
| `extras.comparisons.forecastGust.from` | date (YYYY-MM-DD) | yes | 7 | First day compared. |
| `extras.comparisons.forecastGust.to` | date (YYYY-MM-DD) | yes | 7 | Last day compared: not before the first. |
| `extras.comparisons.forecastGust.gustingHours` | whole number, 1 or more | yes | 7 | Hours the station reported a gust. |
| `extras.comparisons.forecastGust.above` | whole number, 0 or more | yes | 7 | Of them, hours the forecast gust was above the reported one. |
| `extras.comparisons.forecastGust.same` | whole number, 0 or more | yes | 7 | Hours it was the same. |
| `extras.comparisons.forecastGust.below` | whole number, 0 or more | yes | 7 | Hours it was below. |
| `extras.comparisons.forecastGust.meanKt` | number (kt) | yes | 7 | Mean of forecast minus reported gust. |
| `extras.comparisons.forecastGust.medianMissKt` | number (kt), 0 or more | yes | 7 | Half the differences were this or less. |
| `extras.comparisons.forecastGust.p90MissKt` | number (kt), 0 or more | yes | 7 | Nine in ten were this or less. |
| `extras.comparisons.forecastGust.strongGustKt` | number (kt), 0 or more | yes | 7 | The reported gust from which "strong" is counted. |
| `extras.comparisons.forecastGust.strongMeanKt` | number (kt) | yes | 7 | The mean difference on those hours. |
| `extras.comparisons.forecastGust.noGustHours` | whole number, 0 or more | yes | 7 | Hours the station reported no gust. |
| `extras.comparisons.forecastGust.noGustMeanKt` | number (kt) | yes | 7 | On them, the mean forecast gust over the reported steady wind. |
| `extras.comparisons.cloudCover` | object, with `source` and `date` | no | 7 | Forecast cloud cover against the station’s reported ceilings, for the note behind the Ceiling & sky card’s fold. Each figure a whole percentage of the hours compared. |
| `extras.comparisons.cloudCover.source` | string | yes | 7 | Who or what the value came from. |
| `extras.comparisons.cloudCover.date` | date (YYYY-MM-DD) | yes | 7 | The day it was said or read. |
| `extras.comparisons.cloudCover.station` | string (three or four capital letters and digits) | yes | 7 | The station compared against: the reporting station. |
| `extras.comparisons.cloudCover.period` | string | yes | 7 | The months compared, as the card prints them. |
| `extras.comparisons.cloudCover.ceilingHours` | object | yes | 7 | Hours with a ceiling reported: forecast at or above 5/8. |
| `extras.comparisons.cloudCover.ceilingHours.nws` | number (%), 0 to 100 | yes | 7 | NWS. |
| `extras.comparisons.cloudCover.ceilingHours.omStart` | number (%), 0 to 100 | yes | 7 | Open-Meteo, the first hours of its runs. |
| `extras.comparisons.cloudCover.ceilingHours.omDayAhead` | number (%), 0 to 100 | yes | 7 | Open-Meteo, a day ahead. |
| `extras.comparisons.cloudCover.noCeilingHours` | object | yes | 7 | Hours with no ceiling reported: forecast at or above 5/8. |
| `extras.comparisons.cloudCover.noCeilingHours.nws` | number (%), 0 to 100 | yes | 7 | NWS. |
| `extras.comparisons.cloudCover.noCeilingHours.omStart` | number (%), 0 to 100 | yes | 7 | Open-Meteo, the first hours of its runs. |
| `extras.comparisons.cloudCover.noCeilingHours.omDayAhead` | number (%), 0 to 100 | yes | 7 | Open-Meteo, a day ahead. |
| `extras.comparisons.cloudCover.noCeilingHours.omLowStart` | number (%), 0 to 100 | yes | 7 | Open-Meteo’s low cloud, the first hours of its runs. |
| `extras.comparisons.cloudCover.exactlyNoneOrAll` | object | yes | 7 | Hours the forecast was exactly 0% or 100%. |
| `extras.comparisons.cloudCover.exactlyNoneOrAll.nws` | number (%), 0 to 100 | yes | 7 | NWS. |
| `extras.comparisons.cloudCover.exactlyNoneOrAll.omStart` | number (%), 0 to 100 | yes | 7 | Open-Meteo, the first hours of its runs. |
| `extras.relay` | object | no | 7 | A relay of the instance’s own (relay/), for a TAF api.weather.gov does not carry and for the NBM bulletins. |
| `extras.relay.url` | URL (https) | yes | 7 | The relay’s address, with no trailing slash. |
| `extras.relay.tafStation` | string (three or four capital letters and digits) | no | 7 | The one station whose TAF it serves. |
| `extras.relay.nbmStation` | string (three or four capital letters and digits) | no | 7 | The station whose NBM bulletin blocks it serves. |
| `extras.pageCount` | object | no | 7 | Where page views are counted. |
| `extras.pageCount.endpoint` | URL (https) | yes | 7 | The count endpoint; the build’s Content-Security-Policy names it. |
| `extras.researchPages` | list of "parity" or "wind-errors" or "ceiling-errors" or "talk" | no | 7 | The research pages the instance has data for, each once: each is listed in the footer and on the About page only when named here. |

<!-- fields: end -->

## Found on the way

- **Skydive Arizona's reference point is not in the grid cell the survey's first point was in.** `api.weather.gov/points/32.8048,-111.5794` answered PSR 174,27 on 2026-12-02 01:06Z and again at 02:58Z, and `points/32.8070,-111.5866`, the survey's first point, PSR 173,27 at 01:34Z. `docs/sdaz-source-survey-2026-11-30.md` says the two are "in the same NWS grid cell (not re-run)"; they are one cell apart, and that file now says so at its head. Nothing in a config changes: the app looks the cell up from the point each time.
- **A point with five decimals is redirected.** `points/32.80482,-111.57939` answered 301 to `points/32.8048,-111.5794` (2026-12-02 01:34Z). LSPC's point has four decimals for this reason. Skydive Arizona's is kept as the maintainer settled it, with five, and the app cuts a point to four when it asks (`pointsUrl`, `src/api/nws.ts`, since the first move).
- **Two elevations for the Coolidge station.** IEM's network list gives KP08 473.3 m (1,553 ft, the survey's figure and the config's); `api.weather.gov/stations/KP08` gives 479.8 m (1,574 ft), read 2026-12-02 01:06Z and again 02:58Z. Which is right was not checked. The config says both in a printable `caveat` on the station. Which list a config should take, where two differ, is on the maintainer's list.
- **A note ships unless it is taken out.** Vite's `define` hands the bundle the whole object, so a config's notes would be published inside the site's script. `DZ` therefore has them taken out; see "How a config is chosen".
- **A check that stops at the first fault costs a round of editing a fault.** A reviewer writing a first config needed five rounds. The check now reports every fault in one run.
- **`key in fields` let inherited names through.** `constructor`, `toString` and the like passed the "no unknown key" rule and were dropped without a word, since `in` is true of them on every object. The check reads own keys only.
- **The URL parser repairs what a link does not.** `https:foo` parses as an address with the host `foo`. The check holds the string itself to `https://` and a host.
- **The app's type-check is to ES2021,** which has no `Object.hasOwn`; the check uses `Object.prototype.hasOwnProperty.call`, which is the same test.

## Left for later

Each is in `docs/reviews/2026-12-02-round-one-fixes.md` with its question in full where it waits on the maintainer.

- **The credit line on `#about`** ("built on lspc-weather by" the maintainer, linking the repository) is not in the shape: the contract makes it one line no config can leave out, so it is code, and it belongs to the move of scope row 6.
- **Wording built around the tiers** ("LSPC waivered limit", "the LSPC waiver gust ceiling for this experience tier") is typed into six strings in `src/config/thresholds.ts` and `src/domain/advisories.ts`. The config holds the policy's label, its gust wording and its approval rule; how a sentence is built from them for a policy that is not a waiver is the move's to settle.
- **A policy's unit and whom its tiers bind are in the shape; nothing reads them yet.** The code holds LSPC's tiers in mph and as a student's. The move of row 4 has to read `unit`, and a tier's own `binds`, before a drop zone that posts in knots or binds licensed jumpers can be built.
- **What follows from a dated fact** ("so it binds no student here") stays in the code: it is the app's reading, not the drop zone's word. The config holds the claim, its source and its date, and the claim is free text: one written the other way round ("two student rigs carry a round reserve") passes the check, and the code's sentence would then say the opposite of the fact. Whether a fact should carry its sense as a word the code can branch on is on the maintainer's list.
- **The twelve browser-storage keys** start `lspc:`, in five files; the config holds the prefix, and only one key (the citation answers') is held to it by a test.
- **Skydive Arizona's airport identifier, its usual and hop-and-pop exit altitudes, its jump-run airspeeds, its page title and address** are not given by anyone, so they are absent.
- **The gear shop's rental note** (the maintainer, 2026-11-30: "add the rental info as a dated note") has no place in the shape: the handoff of 2026-12-01 lists rental terms among what is reached by a link and not copied, and the two were not reconciled here.
- **The swoop pond's line on Skydive Arizona's map** is not carried: the config has no pin for the pond (a provisional choice), so there is nowhere for a page to print it.
- **Hazards that are briefed and not published** cannot be entered: `hazards.url` is required, since the page's rule is a quotation with its link. Whether a drop zone's own operator may enter hazards with no document behind them is on the maintainer's list.
- **Nearby stations in more than one IEM network** cannot be entered: the card reads them all from one network in one request. A drop zone near a state line needs more than one.
- **A link's `caveat` is not printed.** `src/config/dzLinks.ts` passes on a link's label, address and description. Skydive Arizona's waiver link carries a caveat that it was not opened; no page shows it yet.
- **Per-landing-area elevations** (1,506, 1,509 and 1,510 ft at Skydive Arizona) are not carried: no card reads one.
- **The relay's own station file** (`relay/src/station.ts`) and its allowed origins are not read from the config. A test holds LSPC's config equal to that file's two stations.
- **No `.gitattributes`.** The field list is written with whatever line end this file has, so a Windows checkout no longer fails the list's test; the repository's line ends are still not pinned.
