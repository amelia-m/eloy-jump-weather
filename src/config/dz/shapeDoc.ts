/**
 * The field list of docs/dz-config-shape.md, made from the description the
 * check itself runs on (shape.ts), so the document cannot list a field the
 * check does not know or miss one it does. scripts/dzConfigShape.ts writes
 * it between two marks in the document; tests/dzConfigShapeDoc.test.ts
 * fails when the committed list is not what this returns.
 */
import { shapeRows } from './shape';

/** The marks the list sits between in the document. */
export const FIELDS_START = '<!-- fields: written by scripts/dzConfigShape.ts, do not edit by hand -->';
export const FIELDS_END = '<!-- fields: end -->';

/** A table cell: a pipe would end it early. */
const cell = (s: string): string => s.replace(/\|/g, '\\|');

/** The list as a Markdown table, one row per field. */
export function fieldsTable(): string {
  const head = ['| Field | Type | Required | Scope row | What it is |', '|---|---|---|---|---|'];
  const rows = shapeRows().map((r) => {
    const type = r.sourced ? `${r.type}, with \`source\` and \`date\`` : r.type;
    return `| \`${r.path}\` | ${cell(type)} | ${r.required ? 'yes' : 'no'} | ${r.scopeRow ?? 'all'} | ${cell(r.about)} |`;
  });
  return [...head, ...rows].join('\n');
}

/** The document with its list replaced by the current one, or null when
 *  the marks are not both there, in order.
 *
 *  The list is written with the line end the document already has. A
 *  checkout made with `core.autocrlf=true` (a Windows machine's usual
 *  setting; this repository has no .gitattributes to say otherwise) holds
 *  the file with CRLF, and a list joined with bare line feeds was then
 *  never equal to the committed one: the test failed on a correct
 *  document, and the script it told the reader to run rewrote 200 lines
 *  with the other line end. */
export function withFieldsTable(doc: string): string | null {
  const start = doc.indexOf(FIELDS_START);
  const end = doc.indexOf(FIELDS_END);
  if (start === -1 || end === -1 || end < start) return null;
  const eol = doc.includes('\r\n') ? '\r\n' : '\n';
  const table = fieldsTable().split('\n').join(eol);
  return `${doc.slice(0, start + FIELDS_START.length)}${eol}${eol}${table}${eol}${eol}${doc.slice(end)}`;
}
