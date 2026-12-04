/**
 * The setup lookup, run for one point: which free sources serve it. It
 * replaces the by-hand scripts/dzSourceSurvey.py.
 *
 *   NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt \
 *   npx tsx scripts/dzSetup.ts --lat 32.80482 --lon -111.57939 \
 *     --name "Skydive Arizona" --pin "North:32.80612,-111.58155" \
 *     --out dz-setup.json
 *
 * (The two variables are the sandbox's proxy; elsewhere leave them out.)
 *
 *   --lat, --lon       the reference point, decimal degrees (required)
 *   --name             the drop zone's name, for the heading
 *   --pin NAME:LAT,LON a further pin (a second landing area); repeatable
 *   --states AZ,CA     states to ask IEM about beside those found
 *   --out FILE         where the result is written as JSON (required)
 *   --save-answers FILE  also write every answer, cut to the fields read,
 *                      in the form the tests replay (tests/fixtures/dzSetup/)
 *
 * It prints one table and writes the same result as JSON. It asks
 * api.weather.gov, mesonet.agron.iastate.edu and epqs.nationalmap.gov and
 * nothing else: no forecast model is fetched, so it spends none of
 * Open-Meteo's quota.
 *
 * Exit status: 0 when every source answered, 1 when any did not (the table
 * and the JSON are still written, and say which), 2 for a bad command
 * line. A 404 for a station asked by name is an answer, not a failure.
 */
import { writeFileSync } from 'node:fs';
import { formatDzSetup, type Answer, type DzSetupRequest, type Pin } from '../src/domain/dzSetup';
import { lookUpDzSetup, networkGet, type SavedAnswers } from './dzSetupLookup';

function usage(problem: string): never {
  console.error(`${problem}\nusage: tsx scripts/dzSetup.ts --lat <deg> --lon <deg> [--name <text>] [--pin <name>:<lat>,<lon>]... [--states <ST,ST>] --out <file.json> [--save-answers <file.json>]`);
  process.exit(2);
}

function parseArgs(argv: readonly string[]): { request: DzSetupRequest; out: string; saveAnswers: string | null } {
  const one: Record<string, string> = {};
  const pins: Pin[] = [];
  for (let i = 0; i < argv.length; i += 2) {
    const flag = argv[i];
    const value = argv[i + 1];
    if (!/^--(lat|lon|name|pin|states|out|save-answers)$/.test(flag ?? '')) usage(`unknown option: ${flag}`);
    if (value == null) usage(`${flag} needs a value`);
    if (flag === '--pin') {
      const m = /^(.+):\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/.exec(value);
      if (!m) usage(`--pin takes NAME:LAT,LON, not ${JSON.stringify(value)}`);
      else pins.push({ name: m[1].trim(), lat: Number(m[2]), lon: Number(m[3]) });
    } else one[flag.slice(2)] = value;
  }
  const lat = Number(one.lat);
  const lon = Number(one.lon);
  if (one.lat == null || one.lon == null || !Number.isFinite(lat) || !Number.isFinite(lon)) usage('--lat and --lon are required, as decimal degrees');
  for (const p of [{ name: 'the reference point', lat, lon }, ...pins]) {
    if (Math.abs(p.lat) > 90 || Math.abs(p.lon) > 180) usage(`${p.name}: ${p.lat}, ${p.lon} is not a latitude and longitude`);
  }
  if (!one.out) usage('--out is required: the result is written there as JSON');
  return {
    request: { name: one.name ?? null, lat, lon, pins, states: one.states ? one.states.split(',') : [], nowMs: Date.now() },
    out: one.out,
    saveAnswers: one['save-answers'] ?? null,
  };
}

/** The saved answers with one address a line, so a re-recorded fixture
 *  diffs by source and a 60 KB station list is not one line with the rest. */
const savedText = (saved: SavedAnswers): string =>
  `{\n"request": ${JSON.stringify(saved.request)},\n"asked": {\n${Object.entries(saved.asked)
    .map(([url, answer]: [string, Answer]) => `${JSON.stringify(url)}: ${JSON.stringify(answer)}`)
    .join(',\n')}\n}\n}\n`;

const { request, out, saveAnswers } = parseArgs(process.argv.slice(2));
const { result, saved } = await lookUpDzSetup(request, networkGet);
console.log(formatDzSetup(result));
writeFileSync(out, JSON.stringify(result, null, 2) + '\n');
console.log(`\nWritten as JSON to ${out}`);
if (saveAnswers) {
  writeFileSync(saveAnswers, savedText(saved));
  console.log(`Answers saved to ${saveAnswers}`);
}
process.exit(result.sources.some((s) => !s.ok) ? 1 : 0);
