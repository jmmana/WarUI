import {
  createGrid,
  createReferenceResolver,
  type ReferenceMode,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const resolver = createReferenceResolver(grid, {
  formulas: { referenceMode: 'columnId', rowAddressing: 'index' },
});
const result = resolver.resolveReference('$C$2:C10');
if (result.ok) console.log(result.normalized, result.ranges);
else console.log(result.error);`;

type Row = Record<string, number>;

export default {
  featureId: 'GRID-A13-F03',
  title: 'Cell reference grammar',
  description:
    'Type an A1-style reference and see which grid cells it resolves to.',
  expectedBehavior:
    'B2:D4 highlights a 3x3 block and A:A highlights a column. Hiding column B shifts letters in visual mode but not in columnId mode.',
  controls: [
    { name: 'reference', label: 'Reference', type: 'text', default: 'B2:D4' },
    {
      name: 'referenceMode',
      label: 'Reference mode',
      type: 'select',
      default: 'visual',
      options: [
        { value: 'visual', label: 'Visual' },
        { value: 'columnId', label: 'Column id' },
      ],
    },
    { name: 'hideB', label: 'Hide column B', type: 'checkbox', default: false },
    {
      name: 'letters',
      label: 'Show letter headers',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'resolveReference',
      description: 'Resolves reference text to columns and rows.',
    },
    {
      kind: 'Method',
      name: 'getCellAddress',
      description: 'Returns the address of a cell by row id and column id.',
    },
    {
      kind: 'Option',
      name: 'formulas.referenceMode',
      type: "'visual' | 'columnId'",
      description: 'How column letters are assigned.',
    },
    {
      kind: 'Option',
      name: 'formulas.columnLetterMap',
      type: 'Record<string, string>',
      description: 'Explicit letter to column id mapping.',
    },
    {
      kind: 'Option',
      name: 'formulas.rowAddressing',
      type: "'index' | 'rowId'",
      description: 'How row numbers are assigned.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const ids = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6'];
    const hideB = values.hideB === true;
    const grid = createGrid<Row>({
      batching: 'sync',
      rows: Array.from({ length: 10 }, (_, i) =>
        Object.fromEntries([
          ['id', i + 1],
          ...ids.map((c) => [c, (i + 1) * 10]),
        ]),
      ),
      columns: ids.map((id) => ({
        id,
        field: id,
        hidden: hideB && id === 'c2',
      })),
      getRowId: (row) => row.id as number,
    });
    const resolver = createReferenceResolver(grid, {
      formulas: { referenceMode: values.referenceMode as ReferenceMode },
    });
    const result = resolver.resolveReference(String(values.reference));
    const hit = new Set<string>();
    if (result.ok)
      for (const range of result.ranges)
        for (const r of range.rowIndices)
          for (const c of range.columnIds) hit.add(`${r}:${c}`);

    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-label', 'Reference result');
    status.textContent = result.ok
      ? `Resolves to ${hit.size} cells (${result.normalized})`
      : result.error;
    const note = doc.createElement('span');
    note.id = 'grid-a13-f03-note';
    note.hidden = true;
    note.textContent = 'referenced by input';

    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Reference grid');
    const headRow = table.createTHead().insertRow();
    headRow.insertCell();
    const visible = grid.getColumns().filter((c) => !c.hidden);
    for (const column of visible) {
      const th = doc.createElement('th');
      th.scope = 'col';
      const letters = resolver.getColumnLetters(column.id) ?? '';
      if (values.letters === true) {
        th.textContent = letters;
        th.setAttribute('aria-label', `Column ${letters}`);
      } else th.textContent = column.id;
      headRow.append(th);
    }
    const body = table.createTBody();
    grid.getState().rows.forEach((row, r) => {
      const tr = body.insertRow();
      const rh = doc.createElement('th');
      rh.scope = 'row';
      rh.textContent = String(r + 1);
      tr.append(rh);
      for (const column of visible) {
        const td = tr.insertCell();
        td.textContent = String(grid.getCellValue(row, column.id));
        if (hit.has(`${r}:${column.id}`)) {
          td.dataset.referenced = 'true';
          td.style.background = 'Highlight';
          td.style.color = 'HighlightText';
          td.setAttribute('aria-describedby', note.id);
        }
      }
    });
    target.append(status, note, table);
  },
} satisfies Example;
