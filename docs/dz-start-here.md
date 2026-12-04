# Start here: making the app serve more than one drop zone

Written 2026-12-02 by an agent (Claude Code) in the first fix pass (`docs/dz-build-brief-2026-12-02.md`, lane E), for anyone handed this work. It says where things stand on that day. When it goes stale, correct it here first: the plan, the contract and the brief are kept as records and are not rewritten.

## What this repository is

A private copy of lspc-weather, the Lincoln Sport Parachute Club's weather page, which is public. It takes lspc-weather's changes one way. **Nothing made here goes to lspc-weather**: no push, pull request, issue or copied file, until the maintainer has chosen a licence for this work (`docs/licence-notice-draft.md` is a draft she has not approved; the `LICENSE` file is still lspc-weather's MIT text). `README.md` and most of `CLAUDE.md` describe LSPC's page and are lspc-weather's; `CLAUDE.md`'s rules for what a page may say hold here for every drop zone. Whether this copy's workflows run was not checked for this page.

The work: everything the app says about one drop zone comes from a config file, so a second drop zone can be built from the same code. The first second drop zone is Skydive Arizona (SDAZ), as the maintainer's own unofficial page. LSPC's page must come out the same after every change.

## What is built, as of 2026-12-02

| Thing | Where | State |
|---|---|---|
| The shape of a config, and the check that stops a build | `src/config/dz/shape.ts`, `docs/dz-config-shape.md` | Built; reviewed three ways and fixed once |
| Three configs | `src/config/dz/lspc.json`, `sdaz.json`, `blank.json` | Built. `blank.json` is a test stand-in at LSPC's own point, not a file to copy |
| Choosing a config for a build | `DZ_CONFIG=sdaz DZ_PREVIEW=1 npm run build`; `src/config/dz/load.ts` | Built. Any config but LSPC's is refused without `DZ_PREVIEW=1`, and is then a preview: every page says so in a line at its head |
| The place, the stations and the links read the config | `src/config/site.ts`, `src/config/dzLinks.ts`, `docs/dz-values-move-2026-12-02.md` | Built: the contract's scope rows 1 and 2 as values, and row 5 |
| A before-and-after comparison of every rendered page | `scripts/pageText.ts` | Built; run before and after every move. Its header lists what it cannot see |
| The reviews of the first move, and what was done with each finding | `docs/reviews/2026-12-02-lane-d-fixes.md` | The second fix pass (lane F), 2026-12-02 |
| Where the app still holds LSPC's values | `docs/dz-config-walk.md` (read its first line first) | Written before the config existed; partly superseded |
| A lookup of the stations near a point | `scripts/dzSetup.ts`, `docs/dz-setup-lookup.md` | Built, with known faults left as they are: whether it stays is the maintainer's to say |

**Not built:** every other card (exit altitudes and aircraft, wind limits and facts, the page's wording, and what only LSPC has: the contract's rows 3, 4, 6 and 7); any fixture, page or deploy for another drop zone; a starter config; a setup command that writes one; a template repository.

**So a build with another drop zone's config is mostly LSPC's page:** LSPC's wind tiers, its canopy list and its dated facts still print on it. Since the second fix pass (2026-12-02) such a build is refused unless `DZ_PREVIEW=1` is set, and with it every page is headed by a line that names the drop zone the build is for and says parts of the page still describe LSPC. The figures measured at LSPC's station are no longer printed beside another station's name, and nothing of LSPC's is drawn or counted for another address (its QR code, its page counter, its relay's cloud bulletins). It builds, and the tests render it, to prove the moved parts. It is still not to be shown to anyone as that drop zone's page.

## What is provisional, and what waits on the maintainer

Five choices in `sdaz.json` are the dispatching session's and not yet hers. Each carries a `note` that opens "provisional, not yet the maintainer's choice", and a test holds the list to these: KP08 as the station the flags read, KCGZ named second, the TAF chain (KIWA, KPHX, KSDL), the hazards as a standing note, and no pin for the swoop pond.

What waits on her is in more than one place. Counted 2026-12-02:

| Where | What | Items |
|---|---|---|
| `docs/open-questions.md`, "The config build, round one" | The running list: raised by the lookup, by the config, by the first move and by the walk | 4, 6, 4 and 8 |
| `docs/reviews/2026-12-02-round-one-fixes.md`, "Left for the maintainer" | Questions the three reviews raised that a fix could not settle | Listed there in full |
| `docs/sdaz-handoff-2026-12-01.md`, "Deferred, for the maintainer" | Skydive Arizona's open choices | 9 |
| `docs/dz-values-move-2026-12-02.md`, "Open" | What the first move left (its head says which the second fix pass closed) | 10 |
| `docs/reviews/2026-12-02-lane-d-fixes.md`, "Left for the maintainer" | Questions the three reviews of the first move raised that a fix could not settle, the preview line's wording among them | Listed there in full |
| `docs/dz-config-shape.md`, "Left for later" | What the shape does not carry | 14 |
| `docs/dz-setup-lookup.md`, "Not done, and assumed" | The lookup's | 9 |
| `docs/dz-template-plan.md`, "For the maintainer" | The template's decisions, licence and Open-Meteo's terms for a business among them | 20 |
| `docs/licence-notice-draft.md` | The licence notice | 3 |

## Four documents, four numberings

| Document | What it is | Numbered by |
|---|---|---|
| `docs/dz-template-plan.md` | The full proposal for a template any drop zone could use. Kept as written; its names are mapped to the built ones in its second section | Phases 1 to 7 |
| `docs/task-contract-dz-config.md` | The cut-down job the maintainer agreed: the config, with SDAZ first. Its constraints and acceptance lines bind every change | Phases 1 to 3, all inside the plan's phase 3; scope rows 1 to 7 |
| `docs/dz-build-brief-2026-12-02.md` | How the first two rounds were dispatched to agents | Lanes A to E, in rounds one and two |
| `docs/dz-config-walk.md` | Where each of LSPC's values sits in the code, and a recommended order of moves | Steps 1 to 10 |

Where they differ: the contract over the plan; the brief over the contract only where it says the maintainer's instruction of 2026-12-01 replaces it (lanes side by side), and the contract's own "Where it stands" lists the three places the first round departed from it; `CLAUDE.md`'s rules over all of them. The order of the remaining moves is not settled: the contract runs rows 1 to 7, the walk recommends another order, and that is one of the eight questions the walk put to her. Every merge waits for her.

## Where a developer starts

1. Read `CLAUDE.md` ("The rule that governs everything here"), then the contract, then `docs/dz-config-shape.md`.
2. Run the four gates: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`. Install nothing new, and send no request to Open-Meteo from a shared machine: its daily quota is per address. The suite also runs for each other config: `DZ_CONFIG=sdaz DZ_PREVIEW=1 npm test` and the same with `blank`. A test that holds LSPC's own values is written with `itLspc` or `describeLspc` (`tests/support/lspc.ts`) and is skipped, by name, under any other config; everything else must pass under all three.
3. See a config fail: change a value in a copy of `src/config/dz/sdaz.json`, point `DZ_CONFIG` at the copy and build with `DZ_PREVIEW=1`. The message names every fault with its path. Without the setting the build is refused, and says why.
4. A module under `src/domain/` takes a drop zone's value as an argument, or reads it from a module that holds values and reads no file. `tests/dzPure.test.ts` imports every one of them under plain Node and fails if any asks for the file system. A script run with tsx that reads `SITE` or anything made from the config starts with `import '../src/config/dz/forNode';`.
5. Before changing what a page prints: build with `BASE_PATH=/ VITE_USE_FIXTURES=true npm run build`, save the pages with `scripts/pageText.ts` (its header has the command), and compare after. LSPC's pages must be the same.
6. A new rule in the check gets a refusing case in `tests/dzConfigRules.test.ts`, proven by taking the rule out and watching the case fail.
7. A fact about a drop zone goes in its config with who said it and when, read at the source that day. A quotation is the source's own words, short, linked and dated. Nothing a page prints is advice, a verdict, or silence where a rule may exist.

## If you run a drop zone

Nothing here is ready for you yet, and this page will say so until it is. You cannot get a page of your own from this repository today: only the place, the stations and the links follow a config, there is no file to copy and fill in, and whether another drop zone may use this work at all waits on a licence the maintainer has not chosen. A drop zone that is a business has a further open question, since the winds come from Open-Meteo's free service, which is for non-commercial use (`docs/open-meteo-terms.md`).

What it would ask of you, when it is ready: where you land, as points on a map; which weather station you trust; how high you exit and what you fly; your own posted wind limits and landing rules, in your own words, with where they are posted; and links to your own pages. It would never copy your hours or prices, and it would never say whether to jump.
