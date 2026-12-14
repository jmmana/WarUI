import { mountGridDemo } from './_demo/index.js';
import { createSortDraft } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createSortDraft } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst draft = createSortDraft({\n  columns: ['name', 'dept', 'pay'],\n  levels: [{ columnId: 'name', direction: 'asc' }],\n});\ndraft.add({ columnId: 'dept', direction: 'desc' });\ndraft.move(1, 0);\nconst before = draft.committed().map((l) => l.columnId).join(', ');\ndraft.add({ columnId: 'gone', direction: 'asc' });\nconst invalid = draft.apply();\ndraft.remove(2);\nconst applied = draft.apply();\nconst pairs: [string, string][] = [\n  ['Committed before apply', before],\n  ['Apply with a deleted field', invalid.applied ? 'applied' : invalid.issues[0]!.code],\n  ['Apply after fixing', applied.applied ? draft.committed().map((l) => l.columnId + ' ' + l.direction).join(', ') : 'failed'],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Transactional multi-level sort dialog\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A09-F27',
  title: 'Transactional multi-level sort dialog',
  description:
    'A draft of sort levels can be reordered, duplicated and deleted, then applied together or cancelled.',
  expectedBehavior:
    'Reordering changes only the draft. Apply emits one validated change. Cancel restores the committed sort.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createSortDraft',
      description:
        'Creates a draft with add, duplicate, remove, move, validate, apply and cancel.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const draft = createSortDraft({
      columns: ['name', 'dept', 'pay'],
      levels: [{ columnId: 'name', direction: 'asc' }],
    });
    draft.add({ columnId: 'dept', direction: 'desc' });
    draft.move(1, 0);
    const before = draft
      .committed()
      .map((l) => l.columnId)
      .join(', ');
    draft.add({ columnId: 'gone', direction: 'asc' });
    const invalid = draft.apply();
    draft.remove(2);
    const applied = draft.apply();
    const pairs: [string, string][] = [
      ['Committed before apply', before],
      [
        'Apply with a deleted field',
        invalid.applied ? 'applied' : invalid.issues[0]!.code,
      ],
      [
        'Apply after fixing',
        applied.applied
          ? draft
              .committed()
              .map((l) => l.columnId + ' ' + l.direction)
              .join(', ')
          : 'failed',
      ],
    ];
    const tableRows: Row[] = pairs.map(([input, result], i) => ({
      id: String(i + 1),
      input,
      result,
    }));
    const demo = mountGridDemo<Row>(target, {
      data: tableRows,
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Transactional multi-level sort dialog',
    });
    void demo;
  },
} satisfies Example;
