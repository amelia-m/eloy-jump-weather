/**
 * Write the field list into docs/dz-config-shape.md from the description
 * the config check runs on (src/config/dz/shape.ts). Run by hand after
 * changing that description:
 *
 *   npx tsx scripts/dzConfigShape.ts
 *
 * The prose around the list is written by hand and left alone: only what
 * sits between the two marks is replaced. tests/dzConfigShapeDoc.test.ts
 * fails when the committed list is not what this would write.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { shapeRows } from '../src/config/dz/shape';
import { withFieldsTable } from '../src/config/dz/shapeDoc';

const file = fileURLToPath(new URL('../docs/dz-config-shape.md', import.meta.url));
const next = withFieldsTable(readFileSync(file, 'utf8'));
if (next === null) {
  console.error(`${file} has lost one of the two marks the field list sits between; nothing written`);
  process.exit(1);
}
writeFileSync(file, next);
console.log(`Wrote ${shapeRows().length} fields to ${file}`);
