import { mountGridDemo } from './_demo/index.js';
import { fillDirectionForKey, planKeyboardFill } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = [
  'Ctrl+D',
  'Ctrl+Shift+D',
  'Ctrl+R',
  'Ctrl+Shift+R',
  'Ctrl+X',
];

const snippet =
  "import { defineWarGrid, fillDirectionForKey, planKeyboardFill } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = {};\nconst inputs: string[] = ['Ctrl+D','Ctrl+Shift+D','Ctrl+R','Ctrl+Shift+R','Ctrl+X'];\nconst compute = (v: string): string => (() => { const parts = v.split('+'); const dir = fillDirectionForKey({ key: parts[parts.length - 1]!, ctrlKey: true, metaKey: false, shiftKey: parts.includes('Shift') }); if (!dir) return 'no command'; const copies = planKeyboardFill({ top: 1, left: 1, bottom: 3, right: 2 }, dir); return dir + ': ' + String(copies.length) + ' cells, first copy r' + String(copies[0]!.fromRow) + 'c' + String(copies[0]!.fromColumn) + ' to r' + String(copies[0]!.toRow) + 'c' + String(copies[0]!.toColumn); })();\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Keyboard fill commands\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Key (range rows 1-3, columns 1-2)\", width: 260 },\n  { id: 'result', field: 'result', header: \"Command\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A12-F18',
  title: 'Keyboard fill commands',
  description:
    'Ctrl/Cmd+D and +R fill the selection down and right from its first row or column, with Shift for the opposite direction.',
  expectedBehavior:
    'The key maps to a direction; the copies show which cell feeds which.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'fillDirectionForKey',
      description: 'Key to fill direction.',
    },
    {
      kind: 'Function',
      name: 'planKeyboardFill',
      description: 'Copies for a fill command.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = {};
    const compute = (v: string): string =>
      (() => {
        const parts = v.split('+');
        const dir = fillDirectionForKey({
          key: parts[parts.length - 1]!,
          ctrlKey: true,
          metaKey: false,
          shiftKey: parts.includes('Shift'),
        });
        if (!dir) return 'no command';
        const copies = planKeyboardFill(
          { top: 1, left: 1, bottom: 3, right: 2 },
          dir,
        );
        return (
          dir +
          ': ' +
          String(copies.length) +
          ' cells, first copy r' +
          String(copies[0]!.fromRow) +
          'c' +
          String(copies[0]!.fromColumn) +
          ' to r' +
          String(copies[0]!.toRow) +
          'c' +
          String(copies[0]!.toColumn)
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
          header: 'Key (range rows 1-3, columns 1-2)',
          width: 260,
        },
        { id: 'result', field: 'result', header: 'Command', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Keyboard fill commands',
    });
    const update = () => demo.grid.setRows(rows());
  },
} satisfies Example;
