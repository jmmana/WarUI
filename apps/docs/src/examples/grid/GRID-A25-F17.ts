import { mountGridDemo } from './_demo/index.js';
import {
  containerBreakpoint,
  visibleColumnsForWidth,
  hiddenColumnsForWidth,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['320', '480', '560', '700', '900', '1300'];

const snippet =
  "import { defineWarGrid, containerBreakpoint, visibleColumnsForWidth, hiddenColumnsForWidth } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = {};\nconst inputs: string[] = ['320','480','560','700','900','1300'];\nconst compute = (v: string): string => (() => { const w = Number(v); const cols = [{ id: 'name', width: 200 }, { id: 'email', width: 240, priority: 2 }, { id: 'phone', width: 160, priority: 3 }, { id: 'status', width: 100, priority: 1 }, { id: 'notes', width: 300, priority: 4, minContainerWidth: 1200 }]; return containerBreakpoint(w) + ': ' + visibleColumnsForWidth(cols, w).join(', ') + ' | hidden: ' + (hiddenColumnsForWidth(cols, w).join(', ') || 'none'); })();\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Responsive columns with container breakpoints\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Container width (px)\", width: 260 },\n  { id: 'result', field: 'result', header: \"Columns\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A25-F17',
  title: 'Responsive columns with container breakpoints',
  description:
    'Columns hide by priority as the grid container narrows, based on its own width, and the hidden ones can be offered elsewhere.',
  expectedBehavior:
    'Narrowing the width hides low priority columns first; name always stays.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'visibleColumnsForWidth',
      description: 'Columns that fit.',
    },
    {
      kind: 'Function',
      name: 'containerBreakpoint',
      description: 'Small, medium or large container.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {};
    const compute = (v: string): string =>
      (() => {
        const w = Number(v);
        const cols = [
          { id: 'name', width: 200 },
          { id: 'email', width: 240, priority: 2 },
          { id: 'phone', width: 160, priority: 3 },
          { id: 'status', width: 100, priority: 1 },
          { id: 'notes', width: 300, priority: 4, minContainerWidth: 1200 },
        ];
        return (
          containerBreakpoint(w) +
          ': ' +
          visibleColumnsForWidth(cols, w).join(', ') +
          ' | hidden: ' +
          (hiddenColumnsForWidth(cols, w).join(', ') || 'none')
        );
      })();
    const pairs = (): [string, string][] =>
      inputs.map((v): [string, string] => [v, compute(v)]);
    const rows = (): Row[] =>
      pairs().map(([input, result], i) => ({
        id: String(i + 1),
        input,
        result,
      }));
    const demo = mountGridDemo<Row>(target, {
      data: rows(),
      columns: [
        {
          id: 'input',
          field: 'input',
          header: 'Container width (px)',
          width: 260,
        },
        { id: 'result', field: 'result', header: 'Columns', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Responsive columns with container breakpoints',
    });
    const update = () => demo.grid.setRows(rows());
  },
} satisfies Example;
