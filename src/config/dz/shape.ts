/**
 * The shape of a drop zone's config: what a JSON file under this folder has
 * to hold for the app to be built for that drop zone, written once so that
 * the TypeScript type, the check that fails a build and the field list in
 * docs/dz-config-shape.md cannot drift apart. Each of the three is derived
 * from the one description below (`DZ_CONFIG_SHAPE`).
 *
 * The file is JSON (the maintainer, 2026-11-30: a setup command, the Python
 * scripts and someone who is not a programmer can all read and write it),
 * and JSON takes no comments, so the "who said so, and when" lives in fields
 * of its own. Her two rules that day, which every object here follows:
 *
 * - A value that came from someone carries `source` and `date` beside it,
 *   and the page may print them, as it prints a dated drop-zone fact today.
 *   `url` links the source where it has an address. `caveat` is what a
 *   reader should know before relying on the value ("not confirmed against
 *   a pilot's GPS"), and the page may print that too.
 * - Any object may carry a `note` the app never shows, for the reader of
 *   the file. Long reasoning stays in docs/, with the note pointing to it.
 *
 * The check reports every fault it finds in one run, each with its path:
 * a hand-edited file is then fixed in one pass, where a check that stopped
 * at the first fault took a round of editing for each (five rounds for a
 * first config, in the review of 2026-12-02).
 *
 * Pure: no I/O and no clock. Reading the file is src/config/dz/index.ts,
 * which also gives the check the day it runs on.
 */
import { withoutNotes } from './published';

export { withoutNotes };

/** One thing wrong with a config: the field's path ("stations.reporting.lat",
 *  or "" for the file as a whole) and what is wrong with it. */
export interface DzConfigFault {
  readonly path: string;
  readonly problem: string;
}

const faultLine = (f: DzConfigFault): string => `${f.path === '' ? 'the config' : f.path}: ${f.problem}`;

/** A config that cannot be used, with every fault found and the path of
 *  each, so a hand-edited file can be fixed without reading this code.
 *  `path` and `problem` are the first fault's. */
export class DzConfigError extends Error {
  readonly path: string;
  readonly problem: string;
  readonly file: string | undefined;
  readonly faults: readonly DzConfigFault[];
  constructor(path: string, problem: string, file?: string, faults: readonly DzConfigFault[] = [{ path, problem }]) {
    const from = file ? `${file}: ` : '';
    // One fault keeps to one line. Several are a line each under a count,
    // so the count says at once that the first is not the only one.
    super(faults.length === 1 ? `${from}${faultLine(faults[0])}` : `${from}${faults.length} faults in the config:\n${faults.map((f) => `  ${faultLine(f)}`).join('\n')}`);
    this.name = 'DzConfigError';
    this.path = path;
    this.problem = problem;
    this.file = file;
    this.faults = faults;
  }
}

/** One run of the check: the faults found so far, and the latest day a
 *  date in the file may be, where the caller knows what day it is. */
export interface CheckRun {
  readonly faults: DzConfigFault[];
  /** How many of the faults are a value of the wrong kind or a required
   *  field missing. A rule across fields reads its fields as the kinds
   *  they should be, so it is run only where none of these was found
   *  beneath it; a fault a rule itself reports is not counted, so one
   *  broken rule does not silence the rules above it. */
  malformed: number;
  /** YYYY-MM-DD. Left out, no date is held against the calendar. */
  readonly today?: string;
}

/** The fields any object may carry beside its own (the two rules above). */
export interface Provenance {
  /** Who or what the value came from. */
  source?: string;
  /** The day it was said or read, YYYY-MM-DD. */
  date?: string;
  /** Where the source can be opened. */
  url?: string;
  /** What a reader should know before relying on it. The page may print it. */
  caveat?: string;
  /** For the reader of the file. The app never shows it. */
  note?: string;
}
/** The same fields on a value that is a fact about the place: `source` and
 *  `date` are then required, since an undated, unattributed fact about a
 *  drop zone is what the app's governing rule forbids a card to print. */
export interface Sourced extends Provenance {
  source: string;
  date: string;
}

const PROVENANCE_KEYS = ['source', 'date', 'url', 'caveat', 'note'] as const;

/** One node of the description: how to check a value, and what the field
 *  list says about it. `T` is the checked value's type. */
export interface Shape<T> {
  /** The type as the field list prints it. */
  readonly type: string;
  /** What the field is, in a line, for the field list. */
  readonly about: string;
  /** Returns the value typed. A fault is added to the run and the value
   *  handed back as it came, so the check goes on to the next field; the
   *  caller throws once the whole file has been read. */
  readonly parse: (value: unknown, path: string, run: CheckRun) => T;
  /** An object's own fields, in the order the field list prints them. */
  readonly fields?: Readonly<Record<string, Field>>;
  /** A list's item. */
  readonly item?: Shape<unknown>;
  /** Whether an object must carry `source` and `date`. */
  readonly sourced?: boolean;
}
/** A field a config may leave out. */
export interface OptionalShape<T> extends Shape<T> {
  readonly optional: true;
}
export type Field = Shape<unknown> | OptionalShape<unknown>;

type ValueOf<S> = S extends Shape<infer T> ? T : never;
type OptionalKeys<F> = { [K in keyof F]: F[K] extends { readonly optional: true } ? K : never }[keyof F];
type Flat<T> = { [K in keyof T]: T[K] };
type FieldsOf<F> = Flat<
  { [K in Exclude<keyof F, OptionalKeys<F>>]: ValueOf<F[K]> } & { [K in OptionalKeys<F>]?: ValueOf<F[K]> }
>;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** A value as an error message names it: its kind, and the value itself
 *  where it is short, so "a string ("1182")" shows the quotation marks that
 *  are the fault. */
function describe(v: unknown): string {
  if (v === null) return 'null';
  if (v === undefined) return 'nothing';
  if (Array.isArray(v)) return 'a list';
  if (typeof v === 'string') return `a string (${JSON.stringify(v.length > 40 ? `${v.slice(0, 40)}...` : v)})`;
  if (typeof v === 'object') return 'an object';
  return `a ${typeof v} (${String(v)})`;
}

/** Whether an object holds a key itself, not by inheritance: `key in o`
 *  is true of "constructor" and "toString" on every object, which let
 *  those names through the check as if they were fields. The app's
 *  type-check is to ES2021, which has no `Object.hasOwn`; this is that. */
const hasOwn = (o: object, key: string): boolean => Object.prototype.hasOwnProperty.call(o, key);

const child = (path: string, key: string): string => (path === '' ? key : `${path}.${key}`);

/** Records a fault in a value itself and hands the value back as it came. */
function fail<T>(run: CheckRun, path: string, problem: string, value: unknown): T {
  run.faults.push({ path, problem });
  run.malformed += 1;
  return value as T;
}

/** A line break, a tab or another control character, and the characters
 *  that take no room on a line (a zero-width space, a byte-order mark):
 *  `trim()` leaves the second kind in place, and a name ending in one
 *  looks right in every editor and matches nothing. */
function unprintable(s: string): boolean {
  for (let i = 0; i < s.length; i += 1) {
    const c = s.charCodeAt(i);
    // C0 and C1 controls; the zero-width and direction marks; the line
    // and paragraph separators; the word joiner; the byte-order mark.
    // Written as numbers: none of them can be seen in this file either.
    if (c < 0x20 || (c >= 0x7f && c <= 0x9f) || (c >= 0x200b && c <= 0x200f) || c === 0x2028 || c === 0x2029 || c === 0x2060 || c === 0xfeff) return true;
  }
  return false;
}

/** A non-empty string on one line. An empty one is refused everywhere: a
 *  part a drop zone has not given is left out of the file, so "absent" has
 *  one spelling and a card never prints a blank where a value should be. */
export function text(about: string): Shape<string> {
  return {
    type: 'string',
    about,
    parse(value, path, run) {
      if (typeof value !== 'string') return fail(run, path, `expected a string, got ${describe(value)}`, value);
      if (value.trim() === '') return fail(run, path, 'an empty string: leave the field out when there is no value', value);
      if (value !== value.trim()) return fail(run, path, `a string with a space at one end (${JSON.stringify(value)})`, value);
      if (unprintable(value)) return fail(run, path, 'holds a line break, a tab or a character that cannot be seen: one line of plain text', value);
      return value;
    },
  };
}

/** A string that has to match a pattern: an identifier that goes into a
 *  feed's address, a file's name. `form` says the pattern in words, for the
 *  message and the field list. */
function formed(about: string, pattern: RegExp, form: string): Shape<string> {
  const plain = text(about);
  return {
    type: `string (${form})`,
    about,
    parse(value, path, run) {
      const before = run.malformed;
      const s = plain.parse(value, path, run);
      if (run.malformed > before) return s;
      if (!pattern.test(s)) return fail(run, path, `expected ${form}, got ${describe(s)}`, s);
      return s;
    },
  };
}

/** How long a quotation of a drop zone's own words may be. The governing
 *  rule lets a page carry "a short attributed quotation of a rule" and
 *  nothing else of a drop zone's pages; this is the figure that makes
 *  "short" something the check can hold. It is a rule about copying, not a
 *  limit any flag reads. The longest in a config today is 306 characters
 *  (one risk of Skydive Arizona's hazards document). */
export const QUOTE_MAX_CHARS = 400;

/** A drop zone's own words, short. */
export function quote(about: string): Shape<string> {
  const plain = text(about);
  return {
    type: `string, at most ${QUOTE_MAX_CHARS} characters`,
    about,
    parse(value, path, run) {
      const before = run.malformed;
      const s = plain.parse(value, path, run);
      if (run.malformed > before) return s;
      if (s.length > QUOTE_MAX_CHARS) {
        return fail(run, path, `${s.length} characters, over the ${QUOTE_MAX_CHARS} a quotation may be: quote the rule's own sentence and link the rest`, s);
      }
      return s;
    },
  };
}

/** A finite number, optionally a whole one within bounds. The bounds are
 *  what a figure of that kind can be at all (a latitude, a count of
 *  minutes), never a limit of the app's own. */
export function number(about: string, opts: { min?: number; max?: number; whole?: boolean; unit?: string } = {}): Shape<number> {
  const range =
    opts.min != null && opts.max != null ? `, ${opts.min} to ${opts.max}` : opts.min != null ? `, ${opts.min} or more` : '';
  return {
    type: `${opts.whole ? 'whole number' : 'number'}${opts.unit ? ` (${opts.unit})` : ''}${range}`,
    about,
    parse(value, path, run) {
      // JSON has no NaN, but a figure typed as 1e400 parses to Infinity.
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        return fail(run, path, `expected a number, got ${describe(value)}`, value);
      }
      if (opts.whole && !Number.isInteger(value)) return fail(run, path, `expected a whole number, got ${value}`, value);
      if (opts.min != null && value < opts.min) return fail(run, path, `${value} is below ${opts.min}`, value);
      if (opts.max != null && value > opts.max) return fail(run, path, `${value} is above ${opts.max}`, value);
      return value;
    },
  };
}

/** A calendar day as YYYY-MM-DD, and a real one: a date typed as
 *  "2026-13-01" or "11/30/2026" would otherwise be printed beside a fact as
 *  when it was said. Where the run knows what day it is, a day that has not
 *  come is refused too: nothing was said or read on it. No earliest day is
 *  held, since any would be a figure of this check's own choosing. */
export function day(about: string): Shape<string> {
  return {
    type: 'date (YYYY-MM-DD)',
    about,
    parse(value, path, run) {
      if (typeof value !== 'string') return fail(run, path, `expected a date as YYYY-MM-DD, got ${describe(value)}`, value);
      // The pattern alone would pass "2026-02-30", which the Date rolls
      // into March: a real day reads back as itself.
      const ms = /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(`${value}T00:00:00Z`) : NaN;
      const real = !Number.isNaN(ms) && new Date(ms).toISOString().slice(0, 10) === value;
      if (!real) return fail(run, path, `expected a date as YYYY-MM-DD, got ${describe(value)}`, value);
      if (run.today !== undefined && value > run.today) return fail(run, path, `${value} has not come yet (the check ran on ${run.today})`, value);
      return value;
    },
  };
}

/** An address a page can link: https, written out with its two slashes,
 *  with a host and no sign-in in it. The string itself is held to the
 *  form, because the URL parser repairs what a link or a joined path will
 *  not ("https:foo" parses, and is no address). */
export function link(about: string): Shape<string> {
  const plain = text(about);
  return {
    type: 'URL (https)',
    about,
    parse(value, path, run) {
      const before = run.malformed;
      const s = plain.parse(value, path, run);
      if (run.malformed > before) return s;
      let url: URL | undefined;
      try {
        url = new URL(s);
      } catch {
        // Left unset: reported below with the value.
      }
      if (!/^https:\/\/[^/\s]/.test(s) || url === undefined || url.protocol !== 'https:' || url.hostname === '') {
        return fail(run, path, `expected an https:// address with a host, got ${describe(s)}`, s);
      }
      if (url.username !== '' || url.password !== '') return fail(run, path, 'an address with a user name or a password in it: a config is published with the site', s);
      return s;
    },
  };
}

/** An IANA time zone by its region name ("America/Phoenix"), spelt as the
 *  list spells it: the sun card and every local day are worked in it, in
 *  the reader's browser. This runtime takes an abbreviation ("EST"), an
 *  offset ("+05:00") and any letter case; an older browser may throw on
 *  each, there and not here, so only the region's name passes. */
export function timeZone(about: string): Shape<string> {
  const plain = text(about);
  return {
    type: 'IANA time zone',
    about,
    parse(value, path, run) {
      const before = run.malformed;
      const s = plain.parse(value, path, run);
      if (run.malformed > before) return s;
      let resolved: string;
      try {
        resolved = new Intl.DateTimeFormat('en-US', { timeZone: s }).resolvedOptions().timeZone;
      } catch {
        return fail(run, path, `not a time zone this runtime knows (${JSON.stringify(s)})`, s);
      }
      if (!/^[A-Za-z_]+\/[A-Za-z0-9_+/-]+$/.test(s)) {
        return fail(run, path, `expected a zone by its region's name, as "America/Chicago", got ${describe(s)}`, s);
      }
      // The runtime answers a zone it knows under an older name with that
      // name ("Asia/Calcutta" for "Asia/Kolkata"), so only a difference of
      // letter case is a fault: the same letters, spelt as the list has them.
      const listed = (Intl as { supportedValuesOf?: (key: 'timeZone') => string[] }).supportedValuesOf?.('timeZone') ?? [];
      const spelt = [resolved, ...listed].find((name) => name !== s && name.toLowerCase() === s.toLowerCase());
      if (spelt !== undefined) return fail(run, path, `spelt "${spelt}", not ${JSON.stringify(s)}: a browser may not know the zone in another letter case`, s);
      return s;
    },
  };
}

/** One of a fixed set of words. */
export function oneOf<const T extends string>(values: readonly T[], about: string): Shape<T> {
  return {
    type: values.map((v) => `"${v}"`).join(' or '),
    about,
    parse(value, path, run) {
      if (typeof value !== 'string' || !values.includes(value as T)) {
        return fail(run, path, `expected ${values.map((v) => `"${v}"`).join(' or ')}, got ${describe(value)}`, value);
      }
      return value as T;
    },
  };
}

/** A fixed value: the shape's own version number. */
export function exactly<const T extends number>(expected: T, about: string): Shape<T> {
  return {
    type: String(expected),
    about,
    parse(value, path, run) {
      if (value !== expected) return fail(run, path, `expected ${expected}, got ${describe(value)}`, value);
      return expected;
    },
  };
}

interface ListOptions<T> {
  /** What makes two items the same thing, where a list may not hold one
   *  twice: a station listed twice is asked for twice and drawn twice.
   *  Returns nothing for an item that has no such key. */
  unique?: (item: T) => string | number | undefined;
  /** The field of an item the key is in, for the fault's path. */
  uniqueField?: string;
}

/** A list with at least one item. An empty list is refused for the reason
 *  an empty string is: no TAF in reach, or no aircraft given, is the field
 *  left out. */
export function list<T>(item: Shape<T>, about: string, opts: ListOptions<T> = {}): Shape<T[]> {
  return {
    type: `list of ${item.fields ? 'objects' : item.type}`,
    about,
    item,
    parse(value, path, run) {
      if (!Array.isArray(value)) return fail(run, path, `expected a list, got ${describe(value)}`, value);
      if (value.length === 0) return fail(run, path, 'an empty list: leave the field out when there is nothing to list', value);
      const before = run.malformed;
      const items = value.map((v, i) => item.parse(v, `${path}[${i}]`, run));
      // Asked only of items of the right kind: a key read off a malformed
      // item would be a second fault about the first.
      if (opts.unique && run.malformed === before) {
        const keys = items.map(opts.unique);
        keys.forEach((key, i) => {
          if (key !== undefined && keys.indexOf(key) !== i) {
            run.faults.push({ path: `${path}[${i}]${opts.uniqueField ? `.${opts.uniqueField}` : ''}`, problem: `${JSON.stringify(key)} is listed twice` });
          }
        });
      }
      return items;
    },
  };
}

/** A pair of numbers, as a chart prints a weight in two units. */
export function pair(about: string): Shape<readonly [number, number]> {
  const n = number(about);
  return {
    type: 'pair of numbers',
    about,
    parse(value, path, run) {
      if (!Array.isArray(value) || value.length !== 2) return fail(run, path, `expected a pair of numbers, got ${describe(value)}`, value);
      return [n.parse(value[0], `${path}[0]`, run), n.parse(value[1], `${path}[1]`, run)];
    },
  };
}

const PROVENANCE_SHAPES: Readonly<Record<(typeof PROVENANCE_KEYS)[number], Shape<string>>> = {
  source: text('Who or what the value came from.'),
  date: day('The day it was said or read.'),
  url: link('Where the source can be opened.'),
  caveat: text('What a reader should know before relying on it; the page may print it.'),
  note: text('For the reader of the file; the app never shows it.'),
};

/** Reports a fault from a rule across fields. */
type Report = (path: string, problem: string) => void;

interface ObjectOptions<T> {
  /** `source` and `date` are required: the object is a fact about the place. */
  sourced?: boolean;
  /** A rule across the object's fields, run once each has passed, so it
   *  reads values of the right kind. Reports each fault with the path of
   *  the field at fault. */
  check?: (value: T, path: string, report: Report) => void;
}

/**
 * An object with the fields given, plus the provenance fields every object
 * may carry. A key that is neither is refused, with its path: in a
 * hand-edited file a misspelt optional field ("elevationFT") would
 * otherwise be dropped in silence and the page would say the value was
 * never given. "A field given" means one the description itself lists:
 * a name every object inherits ("constructor", "toString") is no field.
 */
export function object<F extends Record<string, Field>>(
  about: string,
  fields: F,
  opts: ObjectOptions<Flat<FieldsOf<F> & Sourced>> & { sourced: true },
): Shape<Flat<FieldsOf<F> & Sourced>>;
export function object<F extends Record<string, Field>>(
  about: string,
  fields: F,
  opts?: ObjectOptions<Flat<FieldsOf<F> & Provenance>> & { sourced?: false },
): Shape<Flat<FieldsOf<F> & Provenance>>;
export function object<F extends Record<string, Field>>(
  about: string,
  fields: F,
  opts: ObjectOptions<never> = {},
): Shape<unknown> {
  const sourced = opts.sourced === true;
  const own = Object.entries(fields);
  const allOptional = own.length > 0 && own.every(([, shape]) => 'optional' in shape);
  const isOwn = (key: string): boolean => hasOwn(fields, key);
  return {
    type: 'object',
    about,
    fields,
    sourced,
    parse(value, path, run) {
      if (!isRecord(value)) return fail(run, path, `expected an object, got ${describe(value)}`, value);
      const before = run.malformed;
      for (const key of Object.keys(value)) {
        if (!isOwn(key) && !(PROVENANCE_KEYS as readonly string[]).includes(key)) {
          run.faults.push({ path: child(path, key), problem: 'not a field this config has (a misspelling?)' });
        }
      }
      // Read as own properties only, so a key the file does not hold is
      // never answered by what every object inherits.
      const given = (key: string): unknown => (hasOwn(value, key) ? value[key] : undefined);
      const out: Record<string, unknown> = {};
      for (const [key, shape] of own) {
        const v = given(key);
        if (v === undefined) {
          if (!('optional' in shape)) fail(run, child(path, key), 'missing, and required', undefined);
          continue;
        }
        out[key] = shape.parse(v, child(path, key), run);
      }
      // A part with nothing of its own in it is a second spelling of "left
      // out": `limits: {}` and no `limits` would mean the same thing, and
      // a card would have to know both.
      if (allOptional && own.every(([key]) => given(key) === undefined)) {
        run.faults.push({ path, problem: 'holds none of its own fields: leave it out when there is nothing to give' });
      }
      for (const key of PROVENANCE_KEYS) {
        if (isOwn(key)) continue;
        const v = given(key);
        if (v !== undefined) out[key] = PROVENANCE_SHAPES[key].parse(v, child(path, key), run);
      }
      // A source with no date, or a date with no source, is half an
      // attribution: the page would print "the maintainer, undefined".
      for (const [have, want] of [['date', 'source'], ['source', 'date']] as const) {
        if (out[want] === undefined && (sourced || out[have] !== undefined)) {
          run.faults.push({
            path: child(path, want),
            problem: sourced ? 'missing, and required: this value is a fact about the place, so it says who gave it and when' : `missing beside "${have}": the two are given together`,
          });
        }
      }
      // A caveat, or a source's address, is printed with who said it and
      // when: alone it is a warning from nobody.
      if (!sourced && out.source === undefined && out.date === undefined) {
        const alone = (['caveat', 'url'] as const).find((key) => !isOwn(key) && out[key] !== undefined);
        if (alone !== undefined) {
          run.faults.push({ path: child(path, 'source'), problem: `missing beside "${alone}": it is printed with who said it and when, so "source" and "date" come with it` });
        }
      }
      if (run.malformed === before) {
        (opts.check as ((v: unknown, p: string, report: Report) => void) | undefined)?.(out, path, (p, problem) => run.faults.push({ path: p, problem }));
      }
      return out;
    },
  };
}

/** Marks a field a config may leave out. */
export function optional<T>(shape: Shape<T>): OptionalShape<T> {
  return { ...shape, optional: true };
}

/* ---- The description ---- */

const lat = number('Latitude, decimal degrees north.', { min: -90, max: 90 });
const lon = number('Longitude, decimal degrees east (negative in the United States).', { min: -180, max: 180 });

/** An elevation of the ground. The bounds are the planet's dry land, a
 *  little wide: about -1,400 ft at the Dead Sea's shore and 29,032 ft on
 *  Everest (both from memory, not read for this file). Not a limit of the
 *  app's: a figure outside them is a slip of the keys, or metres typed
 *  with too many digits. */
const elevationFt = (about: string): Shape<number> => number(about, { min: -1500, max: 29100, whole: true, unit: 'ft above mean sea level' });

/** A station's or a field's identifier: three or four capitals and
 *  digits, as the FAA, ICAO and IEM all write theirs. It goes into the
 *  address a feed is asked at, so nothing else may be in it. */
const stationId = (about: string): Shape<string> => formed(about, /^[A-Z0-9]{3,4}$/, 'three or four capital letters and digits');

/** IEM's name for a network ("NE_ASOS"): it goes into IEM's address too. */
const iemNetwork = (about: string): Shape<string> => formed(about, /^[A-Z0-9]+(_[A-Z0-9]+)+$/, 'capital letters, digits and underscores, as NE_ASOS');

/** Whom a posted limit binds. */
const BOUND = ['student', 'licensed'] as const;

/** A citation as the cards print one: the document, the part of it, its
 *  address, when it was read, and what a reader should check. */
const citation = (about: string) =>
  object(
    about,
    {
      ref: text('What the document says, or which part of it, as the citation prints it.'),
      url: link('Where the document can be opened.'),
    },
    { sourced: true },
  );

/** An altitude above the ground. Who gave it and when are carried where
 *  they are on record, and are not required: LSPC's three were typed into
 *  cards with no source beside them, and a config holds what the app held. */
const altitude = (about: string) =>
  object(about, {
    ftAgl: number('The altitude.', { min: 1, whole: true, unit: 'ft above ground level' }),
  });

/** A fact about the drop zone that a card prints beside a published figure
 *  (CLAUDE.md, "A sourced figure the app cannot act on has to say so"):
 *  the claim, who made it and when. What follows from it is the app's
 *  sentence, not the drop zone's, and stays in the code. */
const fact = (about: string) =>
  object(
    about,
    {
      claim: text('The fact, as the clause a card completes: lower case first, no full stop.'),
    },
    { sourced: true },
  );

const DOCUMENT_DATE = 'The day the document itself was made or last revised, where that is known. `date` is only the day it was read, and a rule from 2014 printed with the day someone looked would read as current.';

const site = object(
  'The place (scope row 1).',
  {
    name: text('The drop zone’s name, as the page header prints it.'),
    shortName: optional(text('The word a flag or a note uses for the drop zone ("LSPC"). Without it the page says "this drop zone".')),
    town: optional(text('Town and state, as the header prints them.')),
    airport: optional(
      object('The field’s own identifier, where it has one.', {
        id: stationId('The FAA’s identifier for the field, typed from the FAA’s own lookup and never from a listing.'),
        use: oneOf(['private', 'public'], 'Private-use (no Chart Supplement entry of its own) or public.'),
      }),
    ),
    timeZone: timeZone('The zone local days and the sun card are worked in, by its region’s name. One with no daylight saving is fine.'),
    referencePoint: object(
      'The one point the forecasts, the distances and the elevation are read at.',
      {
        lat,
        lon,
        elevation: object('The field elevation every above-ground figure and density altitude rest on.', {
          ft: elevationFt('The elevation.'),
        }),
      },
      {
        check(point, path, report) {
          // Zero and zero is what two empty boxes become, and is open sea
          // off West Africa. No other point is refused: where a drop zone
          // is, is the drop zone's to say.
          if (point.lat === 0 && point.lon === 0) report(path, 'at latitude 0, longitude 0, which is what two empty values become: give the point');
        },
      },
    ),
    landingAreas: optional(
      list(
        object('A landing area, as a pin.', {
          name: optional(text('The drop zone’s own name for it. Required when there is more than one, and no two the same.')),
          lat,
          lon,
          rules: optional(
            object(
              'The drop zone’s own rules for landing there, in its words: who may, in which direction, under what limit. Printed beside the pin, so an area is never drawn as one any visitor may plan on. Where the source gives rules for several areas, each area carries its own: one pin with a rule makes the pins beside it read as having none.',
              {
                quotes: list(quote('One rule as the source words it.'), 'The rules, each in the drop zone’s own words, a line of the source to an item.'),
                url: link('The drop zone’s page or document the words are on.'),
                documentDate: optional(day(DOCUMENT_DATE)),
              },
              { sourced: true },
            ),
          ),
        }),
        'Every landing area as a named pin, where the drop zone has more than one or lands away from the reference point. Once a list is given the reference point is only where the page reads its data, so an area that sits on that point is listed too. Left out, the reference point is the one landing area.',
        { unique: (area) => area.name, uniqueField: 'name' },
      ),
    ),
    gpsPoint: optional(
      object(
        'The point a jump run is flown on, where the drop zone has one. Left out, the jump-run image is centred on the reference point and says so.',
        { lat, lon },
        { sourced: true },
      ),
    ),
  },
  {
    check(place, path, report) {
      const areas = place.landingAreas ?? [];
      if (areas.length > 1) {
        areas.forEach((a, i) => {
          if (a.name === undefined) report(`${child(path, 'landingAreas')}[${i}].name`, 'missing: with more than one landing area each needs its name');
        });
      }
    },
  },
);

const stations = object(
  'The stations (scope row 2).',
  {
    reporting: object(
      'The station whose reports the cards and the flags read.',
      {
        id: stationId('Its identifier, as its METAR gives it.'),
        name: text('Its name, as the Current conditions card spells it out.'),
        lat,
        lon,
        elevationFt: elevationFt('Its elevation. Where two lists give two figures, say which was taken in `source`.'),
        feeds: list(
          object(
            'A feed the page reads the station’s reports from.',
            {
              feed: oneOf(['iem', 'nws'], 'The Iowa Environmental Mesonet, or api.weather.gov asked for the station by name.'),
              id: stationId('The identifier that feed serves the station under: on api.weather.gov the station’s own, on IEM in the lower 48 the identifier without its K.'),
              network: optional(iemNetwork('IEM’s network for the station, such as NE_ASOS. Required for "iem", and only there.')),
            },
            {
              check(f, path, report) {
                if (f.feed === 'iem' && f.network === undefined) report(child(path, 'network'), 'missing: IEM is asked by network and identifier');
                if (f.feed === 'nws' && f.network !== undefined) report(child(path, 'network'), 'given for "nws": only IEM has networks');
              },
            },
          ),
          'The feeds that serve its reports. Both are asked and the newer report wins, a tie going to IEM, so the order they are listed in changes nothing. A station only one feed serves lists that one.',
          { unique: (f) => f.feed, uniqueField: 'feed' },
        ),
        reportInterval: optional(
          object(
            'How often it usually reports: measured, never assumed, so it says from what and over how long in `source`, and in `caveat` when that was a short while. Left out, the page says it cannot tell when a report is overdue.',
            {
              minutes: number('The usual gap between reports.', { min: 1, whole: true, unit: 'minutes' }),
            },
            { sourced: true },
          ),
        ),
      },
      {
        check(station, path, report) {
          // api.weather.gov has one name for a station, the one its METAR
          // gives: another id here would read a different station's
          // reports under this one's name.
          station.feeds.forEach((f, i) => {
            if (f.feed === 'nws' && f.id !== station.id) {
              report(`${child(path, 'feeds')}[${i}].id`, `"${f.id}" is not the station's own identifier, "${station.id}": api.weather.gov serves a station under that and nothing else`);
            }
          });
        },
      },
    ),
    nearby: optional(
      object('The stations the Nearby METARs card lists, the reporting station among them.', {
        iemNetwork: iemNetwork('The one IEM network a single request reads them all from.'),
        stations: list(
          object('A station on the card.', {
            id: stationId('Its identifier.'),
            iemId: stationId('IEM’s identifier for it.'),
            name: text('Its name, short, as the card prints it.'),
          }),
          'The stations, in the order the card lists them, none twice.',
          { unique: (s) => s.id, uniqueField: 'id' },
        ),
      }),
    ),
    taf: optional(
      object('The TAF chain. Left out where no TAF is in reach.', {
        stations: list(
          object('A station that issues a TAF.', {
            id: stationId('Its identifier.'),
            name: text('Its name, as the TAF card prints it.'),
            lat,
            lon,
            nwsProductLocation: stationId('The NWS text-product location code (the identifier without its K).'),
          }),
          'The stations, nearest or preferred first, none twice: the card reads the first whose TAF is current.',
          { unique: (s) => s.id, uniqueField: 'id' },
        ),
      }),
    ),
    radar: optional(
      object('The NWS radar whose loop the Radar card shows.', {
        id: stationId('The radar’s identifier, such as KOAX.'),
        name: text('Its name.'),
        lat,
        lon,
      }),
    ),
  },
  {
    check(s, path, report) {
      if (s.nearby === undefined) return;
      const at = child(path, 'nearby');
      const mine = s.nearby.stations.find((n) => n.id === s.reporting.id);
      if (mine === undefined) {
        report(`${at}.stations`, `the reporting station, "${s.reporting.id}", is not among them: the card lists it beside its neighbours`);
        return;
      }
      // The card reads every station from the one network in one request,
      // so the reporting station's own IEM entry has to be that network's.
      const iem = s.reporting.feeds.find((f) => f.feed === 'iem');
      if (iem !== undefined && iem.network !== s.nearby.iemNetwork) {
        report(`${at}.iemNetwork`, `"${s.nearby.iemNetwork}" is not the reporting station's own IEM network, "${iem.network}"`);
      }
      if (iem !== undefined && iem.id !== mine.iemId) {
        report(`${at}.stations[${s.nearby.stations.indexOf(mine)}].iemId`, `"${mine.iemId}" is not the reporting station's IEM identifier, "${iem.id}"`);
      }
    },
  },
);

const jumping = object('How it jumps (scope row 3).', {
  exitAltitudes: optional(
    object(
      'Exit altitudes, each only where the drop zone has given it. A card that needs one that is not given says so.',
      {
        highest: optional(altitude('The highest exit: the top of the exit options and of the winds table.')),
        usual: optional(altitude('The usual full-altitude exit: what the Drift card’s exit box opens on.')),
        hopAndPop: optional(altitude('The usual hop-and-pop exit: not above the usual exit.')),
        windsTableFold: optional(altitude('The altitude the folded winds table shows rows up to. Left out, the usual exit.')),
      },
      {
        check(alts, path, report) {
          for (const key of ['usual', 'hopAndPop', 'windsTableFold'] as const) {
            const a = alts[key];
            if (a !== undefined && alts.highest !== undefined && a.ftAgl > alts.highest.ftAgl) {
              report(`${child(path, key)}.ftAgl`, `${a.ftAgl} is above the highest exit, ${alts.highest.ftAgl}`);
            }
          }
          // A hop-and-pop is the low exit by what the words mean: above
          // the usual full-altitude exit, one of the two is in the wrong box.
          if (alts.hopAndPop !== undefined && alts.usual !== undefined && alts.hopAndPop.ftAgl > alts.usual.ftAgl) {
            report(`${child(path, 'hopAndPop')}.ftAgl`, `${alts.hopAndPop.ftAgl} is above the usual exit, ${alts.usual.ftAgl}`);
          }
        },
      },
    ),
  ),
  aircraft: optional(
    list(
      object('A type of aircraft the drop zone flies.', {
        type: text('The type, as a sentence names it ("Cessna 182").'),
        shortType: optional(text('The type as a card’s subtitle abbreviates it ("C-182").')),
        jumpRunAirspeed: optional(
          object(
            'The indicated airspeed it flies on jump run, only where the drop zone has given one. Left out, the airspeed box opens empty and says why.',
            {
              lowKt: number('The figure, or the low end of a range: what the box opens on.', { min: 1, unit: 'kt indicated' }),
              highKt: optional(number('The high end, where a range was given.', { min: 1, unit: 'kt indicated' })),
            },
            {
              sourced: true,
              check(speed, path, report) {
                if (speed.highKt !== undefined && speed.highKt < speed.lowKt) {
                  report(child(path, 'highKt'), `${speed.highKt} is below lowKt, ${speed.lowKt}`);
                }
              },
            },
          ),
        ),
      }),
      'Its aircraft, each type once. Left out, a card says "Jump plane".',
      { unique: (a) => a.type, uniqueField: 'type' },
    ),
  ),
});

const limits = object(
  'Its own wind limits (scope row 4): posted tiers, the drop zone’s word that it posts none, or a search that found none, and one of the three at most. Left out, the page holds nothing on this drop zone’s wind policy and says so.',
  {
    windTiers: optional(
      object(
        'Posted wind-limit tiers, as transcribed from the drop zone’s own policy.',
        {
          label: text('What the profile selector calls the policy ("LSPC waiver").'),
          unit: oneOf(['mph', 'kt'], 'The unit the policy posts its figures in. A tier holds each figure as posted, never converted.'),
          binds: optional(oneOf(BOUND, 'Whom every tier binds, where the policy binds one group. Left out, each tier says whom it binds.')),
          gustWording: optional(text('The policy’s own words on how a gust is measured, printed after a gust ceiling.')),
          approvalRule: optional(text('The policy’s rule on who approves an excursion, as the guidance prints it.')),
          tiers: list(
            object('One tier.', {
              id: formed(
                'The tier’s id in browser storage and in a profile id, such as "waiver:0-5". Unique.',
                /^[A-Za-z0-9][A-Za-z0-9:+._-]*$/,
                'letters, digits and : + . _ - with no space',
              ),
              label: text('The tier as the sign names it ("0–5 jumps").'),
              binds: optional(oneOf(BOUND, 'Whom this tier binds, in a policy with tiers for students and for licensed jumpers.')),
              wind: number('The tier’s maximum wind as posted, in the policy’s unit.', { min: 0 }),
              gust: optional(number('The tier’s gust ceiling as posted, in the policy’s unit, where it has one.', { min: 0 })),
            }),
            'The tiers, in the order the selector offers them.',
            { unique: (t) => t.id, uniqueField: 'id' },
          ),
          citation: object(
            'The policy the tiers were read from: a document, or a sign at the drop zone.',
            {
              ref: text('What the policy is and where it is posted, as the citation prints it.'),
              url: optional(link('Where it can be opened. Left out for a sign or a sheet with no address of its own.')),
            },
            { sourced: true },
          ),
          signPhoto: optional(
            object('A photo of the posted sign, served with the site.', {
              file: formed('Its file name under public/.', /^[A-Za-z0-9][A-Za-z0-9._-]*$/, 'a file’s name with no folder in it'),
            }),
          ),
        },
        {
          check(policy, path, report) {
            // Whom a limit binds is said once: for the whole policy, or
            // tier by tier. Said twice the two could differ, and said
            // nowhere a card would have to guess whose limit it is.
            policy.tiers.forEach((t, i) => {
              const at = `${child(path, 'tiers')}[${i}].binds`;
              if (policy.binds !== undefined && t.binds !== undefined) report(at, 'given beside the policy’s own "binds": say whom the tiers bind once, on the policy or on every tier');
              if (policy.binds === undefined && t.binds === undefined) report(at, 'missing: the policy does not say whom its tiers bind, so each tier does');
            });
          },
        },
      ),
    ),
    nonePosted: optional(
      object(
        'The drop zone’s own word that it posts no wind limit, quoted. Only with this may a card say the drop zone says it has none. That a search found none is `noneFound`, never this.',
        { quote: quote('The drop zone’s words, as said or written.') },
        { sourced: true },
      ),
    ),
    noneFound: optional(
      object(
        'That a search found no posted wind limit: the searcher’s finding, not the drop zone’s word. A card may say only where was looked, when, and where was not, and never that the drop zone has none: an unread sign may post one.',
        {
          searched: text('Where was looked, in full: which site, pages or documents.'),
          notSearched: text('Where a limit could be posted and nobody looked: a board at the drop zone, a waiver, a briefing.'),
        },
        { sourced: true },
      ),
    ),
  },
  {
    check(l, path, report) {
      const given = (['windTiers', 'nonePosted', 'noneFound'] as const).filter((key) => l[key] !== undefined);
      for (const key of given.slice(1)) {
        report(child(path, key), `given beside "${given[0]}": a drop zone posts tiers, says it posts none, or was searched and none found, and a config holds one of the three`);
      }
    },
  },
);

const facts = object('The dated facts about the drop zone that cards print beside a published figure (scope row 4).', {
  studentRoundReserve: optional(fact('Whether any student rig carries a round reserve: what BSR 2-1 H’s second figure turns on.')),
  hopAndPop: optional(fact('Where a hop-and-pop exits against 10,000 ft MSL: which row of 14 CFR 105.17 it is in.')),
});

const hazards = object(
  'The drop zone’s own landing hazards, as a standing note with every case in view (scope row 4). The cases are the source’s words and carry no bearing: the reader matches them to the observed wind, since a note that appeared by direction would need a figure nobody published.',
  {
    url: link('The drop zone’s document the cases are quoted from.'),
    documentDate: optional(day(DOCUMENT_DATE)),
    cases: list(
      object('One case.', {
        heading: quote('The case as the document heads it, in its own words.'),
        risks: list(
          quote('One risk, in the document’s own sentence or sentences.'),
          'What the document gives as the risk under that heading, every one it gives. A heading alone names a wind and a landing area and no hazard, and reads as where to land.',
        ),
      }),
      'Every case the document lists, in its order.',
      { unique: (c) => c.heading, uniqueField: 'heading' },
    ),
  },
  { sourced: true },
);

const links = list(
  object('A page of the drop zone’s own.', {
    label: text('The link’s own words.'),
    url: link('The address.'),
    about: optional(text('What it is, where the label does not say.')),
    show: optional(
      oneOf(
        ['dashboard'] as const,
        'Where else the link is shown: "dashboard" puts it under the dashboard’s header too, on every tab, for a page a jumper opens in a hurry (a load board). Left out, it is on the About page only.',
      ),
    ),
  }),
  'The "At the DZ" list (scope row 5): links only, each once, nothing copied from the pages.',
  { unique: (l) => l.url, uniqueField: 'url' },
);

const nearby = list(
  object('A place near the drop zone, not at it.', {
    label: text('Its name, as its own page or listing gives it.'),
    url: link('The address of its own page, or of the listing that names it.'),
    about: optional(text('What it is, where the label does not say.')),
    lat,
    lon,
    road: optional(
      object('The drive from the drop zone, as a road router worked it out once: its source names the router and its road data, its date the day.', {
        mi: number('Driving distance from the drop zone, in statute miles.', { min: 0, max: 500, unit: 'mi' }),
      }),
    ),
  }),
  'The "Near the DZ" list: places in town a visiting jumper looks for (a grocery store, a pharmacy), each with the point the page measures its straight-line distance from the drop zone to. Links and a distance only, nothing copied from the pages.',
  { unique: (l) => l.url, uniqueField: 'url' },
);

const page = object('Its words (scope row 6).', {
  title: optional(text('The browser tab’s title.')),
  heading: optional(text('The page’s main heading.')),
  description: optional(text('The description a search result or a shared link shows.')),
  disclaimerNames: optional(text('Whom, beside USPA, the banner says has not endorsed the page. Left out, the short name, then the name.')),
  beta: optional(text('A temporary notice above everything on every page, while the instance is new ("In beta: ..."). Left out, none.')),
  statement: optional(text('A statement at the head of every page, in bold and in view in both forms of the banner: for another drop zone, that the page is not its own. Left out, none.')),
  url: optional(link('The deployed page’s address: what the Share page prints and encodes, and the one host page views are counted on. Left out until the instance is deployed.')),
  qrRows: optional(
    list(
      text('One row of modules, left to right: 1 dark, 0 light.'),
      'The Share page’s QR code for `url` plus `?ref=qr`, row by row, as scripts/shareQr.ts writes it: never by hand. Kept here so a build carries its own code and no other drop zone’s; the build stops when the rows are not the code of its address. Left out, the Share page prints the address and draws no code.',
    ),
  ),
  repoUrl: optional(link('Where the instance’s source lives: where the citations page sends a reviewer’s answers.')),
  storagePrefix: optional(text('The prefix of the page’s keys in browser storage, so two instances under one address do not share settings.')),
});

const skills = ['student', 'novice', 'intermediate', 'advanced', 'expert', 'max'] as const;
const weights = pair('Maximum exit weight as the chart prints it, pounds then kilograms.');

const extras = object('What only some drop zones have (scope row 7). Each part left out is a card, a note or a page the build leaves out.', {
  canopy: optional(
    object(
      'The student canopies behind the Wing loading card.',
      {
        maker: text('Who makes the canopy.'),
        model: text('The model the drop zone’s student rigs carry.'),
        chart: object('The maker’s wing-loading chart for the model.', {
          citation: citation('Where the chart is published.'),
          rows: list(
            object('One canopy size.', {
              areaSqFt: number('Canopy area.', { min: 1, unit: 'sq ft' }),
              maxExit: object(
                'Maximum exit weight per skill set.',
                Object.fromEntries(skills.map((s) => [s, weights])) as Record<(typeof skills)[number], typeof weights>,
              ),
            }),
            'The chart’s rows, each size once.',
            { unique: (r) => r.areaSqFt, uniqueField: 'areaSqFt' },
          ),
        }),
        studentSizes: object(
          'Which sizes the student rigs carry.',
          { sqFt: list(number('A canopy area on the chart.', { min: 1, unit: 'sq ft' }), 'The sizes, each a row of the chart.', { unique: (n) => n }) },
          { sourced: true },
        ),
        rigWeight: object(
          'The gear weight added to body weight for exit weight.',
          { lb: number('The weight.', { min: 0, unit: 'lb' }) },
          { sourced: true },
        ),
      },
      {
        check(canopy, path, report) {
          // The card reads a size's maximum exit weights off the chart: a
          // size with no row has none to read.
          const onChart = canopy.chart.rows.map((r) => r.areaSqFt);
          canopy.studentSizes.sqFt.forEach((size, i) => {
            if (!onChart.includes(size)) report(`${child(path, 'studentSizes')}.sqFt[${i}]`, `${size} is not a row of the chart (${onChart.join(', ')})`);
          });
        },
      },
    ),
  ),
  comparisons: optional(
    object('Figures from this drop zone’s own runs of the comparison scripts against its reporting station. Never another station’s.', {
      forecastGust: optional(
        object(
          'The NWS forecast gust against the station’s reports, for the note behind the Wind card’s fold.',
          {
            station: stationId('The station compared against: the reporting station.'),
            from: day('First day compared.'),
            to: day('Last day compared: not before the first.'),
            gustingHours: number('Hours the station reported a gust.', { min: 1, whole: true }),
            above: number('Of them, hours the forecast gust was above the reported one.', { min: 0, whole: true }),
            same: number('Hours it was the same.', { min: 0, whole: true }),
            below: number('Hours it was below.', { min: 0, whole: true }),
            meanKt: number('Mean of forecast minus reported gust.', { unit: 'kt' }),
            medianMissKt: number('Half the differences were this or less.', { min: 0, unit: 'kt' }),
            p90MissKt: number('Nine in ten were this or less.', { min: 0, unit: 'kt' }),
            strongGustKt: number('The reported gust from which "strong" is counted.', { min: 0, unit: 'kt' }),
            strongMeanKt: number('The mean difference on those hours.', { unit: 'kt' }),
            noGustHours: number('Hours the station reported no gust.', { min: 0, whole: true }),
            noGustMeanKt: number('On them, the mean forecast gust over the reported steady wind.', { unit: 'kt' }),
          },
          {
            sourced: true,
            check(run, path, report) {
              if (run.to < run.from) report(child(path, 'to'), `${run.to} is before the first day compared, ${run.from}`);
            },
          },
        ),
      ),
      cloudCover: optional(
        object(
          'Forecast cloud cover against the station’s reported ceilings, for the note behind the Ceiling & sky card’s fold. Each figure a whole percentage of the hours compared.',
          {
            station: stationId('The station compared against: the reporting station.'),
            period: text('The months compared, as the card prints them.'),
            ceilingHours: object('Hours with a ceiling reported: forecast at or above 5/8.', {
              nws: number('NWS.', { min: 0, max: 100, unit: '%' }),
              omStart: number('Open-Meteo, the first hours of its runs.', { min: 0, max: 100, unit: '%' }),
              omDayAhead: number('Open-Meteo, a day ahead.', { min: 0, max: 100, unit: '%' }),
            }),
            noCeilingHours: object('Hours with no ceiling reported: forecast at or above 5/8.', {
              nws: number('NWS.', { min: 0, max: 100, unit: '%' }),
              omStart: number('Open-Meteo, the first hours of its runs.', { min: 0, max: 100, unit: '%' }),
              omDayAhead: number('Open-Meteo, a day ahead.', { min: 0, max: 100, unit: '%' }),
              omLowStart: number('Open-Meteo’s low cloud, the first hours of its runs.', { min: 0, max: 100, unit: '%' }),
            }),
            exactlyNoneOrAll: object('Hours the forecast was exactly 0% or 100%.', {
              nws: number('NWS.', { min: 0, max: 100, unit: '%' }),
              omStart: number('Open-Meteo, the first hours of its runs.', { min: 0, max: 100, unit: '%' }),
            }),
          },
          { sourced: true },
        ),
      ),
    }),
  ),
  relay: optional(
    object(
      'A relay of the instance’s own (relay/), for a TAF api.weather.gov does not carry and for the NBM bulletins.',
      {
        url: link('The relay’s address, with no trailing slash.'),
        tafStation: optional(stationId('The one station whose TAF it serves.')),
        nbmStation: optional(stationId('The station whose NBM bulletin blocks it serves.')),
      },
      {
        check(relay, path, report) {
          // The app joins a path onto this ("/nbm/KPMV"): a slash here
          // makes "//nbm/...", which the relay does not answer.
          if (relay.url.endsWith('/')) report(child(path, 'url'), `ends in a slash (${JSON.stringify(relay.url)}): the app adds the path's own`);
        },
      },
    ),
  ),
  pageCount: optional(
    object('Where page views are counted.', {
      endpoint: link('The count endpoint; the build’s Content-Security-Policy names it.'),
    }),
  ),
  researchPages: optional(
    list(
      oneOf(['parity', 'wind-errors', 'ceiling-errors', 'talk'], 'A research page’s id.'),
      'The research pages the instance has data for, each once: each is listed in the footer and on the About page only when named here.',
      { unique: (id) => id },
    ),
  ),
});

/** The whole config. */
export const DZ_CONFIG_SHAPE = object(
  'A drop zone’s config.',
  {
    schema: exactly(1, 'The version of this shape the file was written to.'),
    site,
    stations,
    jumping: optional(jumping),
    limits: optional(limits),
    facts: optional(facts),
    hazards: optional(hazards),
    links: optional(links),
    nearby: optional(nearby),
    page: optional(page),
    extras: optional(extras),
  },
  {
    check(config, path, report) {
      // A comparison is printed only from the drop zone's own run (the
      // maintainer, 2026-11-30: "never LSPC's figures borrowed"). What
      // can be held here is the station a figure set names: one copied in
      // from another config with its station left as it was fails. One
      // copied in and its station retyped cannot be told from a real run,
      // so this is a guard against a slip, not against a borrowing.
      const reporting = config.stations.reporting.id;
      for (const key of ['forecastGust', 'cloudCover'] as const) {
        const station = config.extras?.comparisons?.[key]?.station;
        if (station !== undefined && station !== reporting) {
          report(
            `${child(path, 'extras')}.comparisons.${key}.station`,
            `"${station}" is not this config's reporting station, "${reporting}": a comparison is printed only from the drop zone's own run`,
          );
        }
      }
    },
  },
);

/** A drop zone's config, checked. */
export type DzConfig = ValueOf<typeof DZ_CONFIG_SHAPE>;

/** Which row of the contract's scope each top-level part serves
 *  (docs/task-contract-dz-config.md, "Scope"); `null` for the version
 *  number, which serves the file itself. Typed over the config's keys so a
 *  new part cannot be added without saying which row it is for. */
export const SCOPE_ROW: Readonly<Record<Exclude<keyof DzConfig, keyof Provenance>, 1 | 2 | 3 | 4 | 5 | 6 | 7 | null>> = {
  schema: null,
  site: 1,
  stations: 2,
  jumping: 3,
  limits: 4,
  facts: 4,
  hazards: 4,
  links: 5,
  nearby: 5,
  page: 6,
  extras: 7,
};

/** Checks a parsed JSON value and returns it as a config, or throws one
 *  DzConfigError carrying every fault found, each with its field's path.
 *  `file` is named in the message when given. `today` (YYYY-MM-DD) is the
 *  latest day a date in the file may be; left out, no date is held against
 *  the calendar, since this module has no clock of its own. */
export function parseDzConfig(raw: unknown, file?: string, opts: { today?: string } = {}): DzConfig {
  const run: CheckRun = { faults: [], malformed: 0, today: opts.today };
  const config = DZ_CONFIG_SHAPE.parse(raw, '', run);
  if (run.faults.length > 0) throw new DzConfigError(run.faults[0].path, run.faults[0].problem, file, run.faults);
  return config;
}

/** One row of the field list. */
export interface ShapeRow {
  path: string;
  type: string;
  required: boolean;
  /** Whether the object must carry `source` and `date`. */
  sourced: boolean;
  scopeRow: number | null;
  about: string;
}

/** Every field of the config, in the description's order, for the field
 *  list in docs/dz-config-shape.md. The provenance fields are listed only
 *  where they are required: any object may carry them, which the doc says
 *  once. */
export function shapeRows(): ShapeRow[] {
  const rows: ShapeRow[] = [];
  const walk = (shape: Shape<unknown>, path: string, required: boolean, scopeRow: number | null): void => {
    rows.push({ path, type: shape.type, required, sourced: shape.sourced === true, scopeRow, about: shape.about });
    const inner = shape.item ?? shape;
    const at = shape.item ? `${path}[]` : path;
    if (!inner.fields) return;
    if (inner.sourced) {
      for (const key of ['source', 'date'] as const) {
        if (key in inner.fields) continue;
        rows.push({ path: `${at}.${key}`, type: PROVENANCE_SHAPES[key].type, required: true, sourced: false, scopeRow, about: PROVENANCE_SHAPES[key].about });
      }
    }
    for (const [key, field] of Object.entries(inner.fields)) {
      walk(field, `${at}.${key}`, !('optional' in field), scopeRow);
    }
  };
  for (const [key, field] of Object.entries(DZ_CONFIG_SHAPE.fields ?? {})) {
    walk(field, key, !('optional' in field), SCOPE_ROW[key as keyof typeof SCOPE_ROW]);
  }
  return rows;
}

/** The optional fields a config holds, by path, provenance fields among
 *  them: what a blank config must have none of. */
export function optionalFieldsPresent(config: unknown): string[] {
  const found: string[] = [];
  const walk = (shape: Shape<unknown>, value: unknown, path: string): void => {
    if (shape.item) {
      if (Array.isArray(value)) value.forEach((v, i) => walk(shape.item as Shape<unknown>, v, `${path}[${i}]`));
      return;
    }
    if (!shape.fields || !isRecord(value)) return;
    for (const key of PROVENANCE_KEYS) {
      const required = shape.sourced === true && (key === 'source' || key === 'date');
      if (!(key in shape.fields) && !required && value[key] !== undefined) found.push(child(path, key));
    }
    for (const [key, field] of Object.entries(shape.fields)) {
      if (value[key] === undefined) continue;
      if ('optional' in field) found.push(child(path, key));
      walk(field, value[key], child(path, key));
    }
  };
  walk(DZ_CONFIG_SHAPE as Shape<unknown>, config, '');
  return found;
}
