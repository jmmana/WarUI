import { mountGridDemo } from './_demo/index.js';
import { resolvePinned, PINNED_OUTSIDE_PART } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, resolvePinned, PINNED_OUTSIDE_PART } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst rows = ['a', 'b', 'c', 'd'].map((id) => ({ id }));\nconst page = rows.slice(0, 2);\nconst passes = (row: { id: string }) => row.id !== 'd';\nconst kept = resolvePinned(rows, ['a', 'd'], passes, page, { keepPinnedRows: true });\nconst follows = resolvePinned(rows, ['a', 'd'], passes, page);\nconst pairs: [string, string][] = [\n  ['keepPinnedRows on', kept.pinned.map((r) => r.id + (r.outsideView ? ' (' + PINNED_OUTSIDE_PART + ')' : '')).join(', ')],\n  ['Filtered count', String(kept.filteredCount)],\n  ['keepPinnedRows off', follows.pinned.map((r) => r.id).join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pinned rows survive filtering and paging\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F38',
  title: 'Pinned rows survive filtering and paging',
  description:
    'With keepPinnedRows, pinned rows stay in the pinned region and are marked when the filter or page would remove them.',
  expectedBehavior:
    'Pinned rows stay and are marked, they are excluded from filtered counts, and with the option off they follow the filter.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'resolvePinned',
      description: 'Pinned region and counts for a filter and page.',
    },
    {
      kind: 'Field',
      name: 'pinned-row-outside-view',
      description: 'CSS part on kept rows outside the view.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const rows = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
    const page = rows.slice(0, 2);
    const passes = (row: { id: string }) => row.id !== 'd';
    const kept = resolvePinned(rows, ['a', 'd'], passes, page, {
      keepPinnedRows: true,
    });
    const follows = resolvePinned(rows, ['a', 'd'], passes, page);
    const pairs: [string, string][] = [
      [
        'keepPinnedRows on',
        kept.pinned
          .map(
            (r) =>
              r.id + (r.outsideView ? ' (' + PINNED_OUTSIDE_PART + ')' : ''),
          )
          .join(', '),
      ],
      ['Filtered count', String(kept.filteredCount)],
      ['keepPinnedRows off', follows.pinned.map((r) => r.id).join(', ')],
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
      label: 'Pinned rows survive filtering and paging',
    });
    void demo;
  },
} satisfies Example;
