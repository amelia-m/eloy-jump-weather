import { describe, expect, it } from 'vitest';
import { SCOPE_ROW, shapeRows } from '../src/config/dz/shape';
import { FIELDS_END, FIELDS_START, withFieldsTable } from '../src/config/dz/shapeDoc';
import lspcJson from '../src/config/dz/lspc.json';
import sdazJson from '../src/config/dz/sdaz.json';
import blankJson from '../src/config/dz/blank.json';
// Raw import: the typecheck has no Node types for the tests.
import shapeDoc from '../docs/dz-config-shape.md?raw';

/* docs/dz-config-shape.md lists every field of a drop zone's config, its
 * type, whether it is required and which row of the contract's scope it
 * serves (the build brief's lane A, acceptance 5). The list is written from
 * the description the check runs on (scripts/dzConfigShape.ts), and these
 * hold the committed document to it. */

const CONFIGS = { lspc: lspcJson, sdaz: sdazJson, blank: blankJson } as const;

describe('the field list in docs/dz-config-shape.md', () => {
  it('is the list the check\'s own description gives', () => {
    expect(
      withFieldsTable(shapeDoc),
      'docs/dz-config-shape.md is not the current shape: run `npx tsx scripts/dzConfigShape.ts` and commit it',
    ).toBe(shapeDoc);
    expect(shapeDoc.indexOf(FIELDS_START)).toBeGreaterThan(-1);
    expect(shapeDoc.indexOf(FIELDS_END)).toBeGreaterThan(shapeDoc.indexOf(FIELDS_START));
  });

  it('is the same list on a checkout with Windows line ends, which the writer keeps', () => {
    // As `core.autocrlf=true` checks the file out. Simulated on the text.
    const crlf = shapeDoc.replace(/\r?\n/g, '\r\n');
    const written = withFieldsTable(crlf);
    expect(written).toBe(crlf);
    // No line of what the script would write ends in a bare line feed.
    expect(/[^\r]\n/.test(written ?? '')).toBe(false);
    // And a document with Unix line ends gains no carriage return.
    expect(withFieldsTable(shapeDoc.replace(/\r\n/g, '\n'))?.includes('\r')).toBe(false);
  });

  it('has a row for every field, each with its type, whether it is required, and a scope row from 1 to 7', () => {
    const rows = shapeRows();
    // The committed document's own table, read from its text: one row a
    // field, in the shape's order. (Until 2026-12-02 this compared the
    // generated table's length with the rows it was generated from.)
    const committed = shapeDoc.slice(shapeDoc.indexOf(FIELDS_START), shapeDoc.indexOf(FIELDS_END));
    const listed = [...committed.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
    expect(listed).toEqual(rows.map((r) => r.path));
    expect(rows.length).toBeGreaterThan(150);
    expect(new Set(rows.map((r) => r.path)).size).toBe(rows.length);
    for (const r of rows) {
      expect(r.type, r.path).not.toBe('');
      expect(r.about, r.path).not.toBe('');
      if (r.path !== 'schema') expect([1, 2, 3, 4, 5, 6, 7], r.path).toContain(r.scopeRow);
    }
    // Every row of the contract's scope is served by some field.
    expect([...new Set(Object.values(SCOPE_ROW).filter((n) => n !== null))].sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
    // Every field a config in the repository uses is on the list.
    const paths = new Set(rows.map((r) => r.path));
    const used = new Set<string>();
    const walk = (v: unknown, path: string): void => {
      if (Array.isArray(v)) v.forEach((x) => walk(x, `${path}[]`));
      else if (typeof v === 'object' && v !== null) {
        for (const [k, x] of Object.entries(v)) {
          if (['source', 'date', 'url', 'caveat', 'note'].includes(k)) continue;
          used.add(path === '' ? k : `${path}.${k}`);
          walk(x, path === '' ? k : `${path}.${k}`);
        }
      }
    };
    for (const json of Object.values(CONFIGS)) walk(json, '');
    for (const p of used) expect(paths, p).toContain(p);
  });
});
