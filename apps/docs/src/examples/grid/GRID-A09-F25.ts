import { mountGridDemo } from './_demo/index.js';
import { nextSortState, getEffectiveSort } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, nextSortState, getEffectiveSort } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, boolean> = { t: true };\nconst pairs = (): [string, string][] => {\nlet ui: 'none' | 'asc' | 'desc' = 'none';\nconst rows: [string, string][] = [];\nfor (let i = 0; i < 3; i++) {\n  ui = nextSortState(ui);\n  const e = getEffectiveSort(ui, s.t, 'Rank');\n  rows.push(['Click ' + (i + 1), 'UI ' + e.ui + ', query ' + e.effective + ' - ' + e.description]);\n}\nreturn rows;\n};\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Inverted sort semantics for rank columns\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A09-F25',
  title: 'Inverted sort semantics for rank columns',
  description:
    'A column can invert the effective direction of its normal sort cycle. Both the UI state and the effective direction are exposed and the query carries the effective one.',
  expectedBehavior:
    'For a lower-is-better rank column the first sort reads ascending in the UI and descending in the query.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'nextSortState',
      description: 'The cycle none, asc, desc, none.',
    },
    {
      kind: 'Function',
      name: 'getEffectiveSort',
      description: 'UI state with the effective direction for the query.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, boolean> = { t: true };
    const pairs = (): [string, string][] => {
      let ui: 'none' | 'asc' | 'desc' = 'none';
      const rows: [string, string][] = [];
      for (let i = 0; i < 3; i++) {
        ui = nextSortState(ui);
        const e = getEffectiveSort(ui, s.t, 'Rank');
        rows.push([
          'Click ' + (i + 1),
          'UI ' + e.ui + ', query ' + e.effective + ' - ' + e.description,
        ]);
      }
      return rows;
    };
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        { id: 'input', field: 'input', header: 'Case', width: 260 },
        { id: 'result', field: 'result', header: 'Outcome', width: 340 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Inverted sort semantics for rank columns',
    });
    demo.toggle('Lower is better', true, (checked) => {
      s.t = checked;
      demo.grid.setRows(rows());
    });
    void demo;
  },
} satisfies Example;
