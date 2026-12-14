import { mountGridDemo } from './_demo/index.js';
import {
  placePagers,
  keepSelectionAfterReload,
  syncPagers,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, placePagers, keepSelectionAfterReload, syncPagers } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst both = placePagers({ position: 'both', align: 'end', showReload: true });\nconst rtl = placePagers({ align: 'start', rtl: true })[0];\nconst kept = keepSelectionAfterReload(['a', 'b'], ['b', 'c']);\nconst pairs: [string, string][] = [\n  ['Position both', both.map((p) => p.where + ' ' + p.justify).join(' | ')],\n  ['Same state in both', JSON.stringify(syncPagers({ page: 3, pageSize: 25 }, 2))],\n  ['Start alignment in RTL', rtl.justify + ' on the ' + rtl.startEdge],\n  ['Selection kept after reload', kept.join(', ')],\n];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Pager placement, alignment and reload button\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A19-F36',
  title: 'Pager placement, alignment and reload button',
  description:
    'The pager renders top, bottom or both, aligns with logical start and end, and can reload the current page.',
  expectedBehavior:
    'Both pagers stay in sync, alignment works in RTL, and reload keeps the selection of rows that remain.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'placePagers',
      description: 'Pager instances for position, align and showReload.',
    },
    {
      kind: 'Function',
      name: 'reloadPage',
      description: 'Refetches the page and keeps selection.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const both = placePagers({
      position: 'both',
      align: 'end',
      showReload: true,
    });
    const rtl = placePagers({ align: 'start', rtl: true })[0];
    const kept = keepSelectionAfterReload(['a', 'b'], ['b', 'c']);
    const pairs: [string, string][] = [
      ['Position both', both.map((p) => p.where + ' ' + p.justify).join(' | ')],
      [
        'Same state in both',
        JSON.stringify(syncPagers({ page: 3, pageSize: 25 }, 2)),
      ],
      ['Start alignment in RTL', rtl.justify + ' on the ' + rtl.startEdge],
      ['Selection kept after reload', kept.join(', ')],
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
      label: 'Pager placement, alignment and reload button',
    });
    void demo;
  },
} satisfies Example;
