/**
 * What of a config the site is given: the file with every `note` taken
 * out, and nothing able to change it afterwards.
 *
 * Kept apart from the check (shape.ts) on purpose. The app reads `DZ`
 * through src/config/dz/index.ts, and whatever that module needs in a
 * reader's browser has to be free of the check's own text: the field
 * descriptions and fault messages are for someone editing a config, and
 * ran to about 20 kB in the site's script when a card first read `DZ`
 * (2026-12-02). Nothing here imports the shape, so the two functions a
 * browser does run bring none of it along.
 *
 * Pure.
 */

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** A config with every `note` taken out, at any depth. The app is given
 *  this and never the file as written: a note is for the reader of the
 *  file (the maintainer, 2026-11-30: "a `note` the app never shows"), so
 *  taking them out before the site is built means no card can come to
 *  print one, and none is published inside the site's script either. */
export function withoutNotes<T>(value: T): T {
  if (Array.isArray(value)) return value.map((v) => withoutNotes(v)) as T;
  if (!isRecord(value)) return value;
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => key !== 'note')
      .map(([key, v]) => [key, withoutNotes(v)]),
  ) as T;
}

/** Freezes a value and everything in it, and returns it. One config is
 *  shared by every module that reads it (under Vitest it is a single
 *  object for the whole worker), so code that changed it, by a sort in
 *  place or a stray assignment, would change the drop zone for everything
 *  that ran after. Frozen, that throws where it happens. */
export function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

/** A config as the site gets it: without its notes, and frozen. */
export function published<T>(config: T): T {
  return deepFreeze(withoutNotes(config));
}
