import { mountGridDemo } from './_demo/index.js';
import { dataBar, dataBarLabel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['-40', '-10', '0', '15', '60', '100', ''];

const snippet =
  "import { defineWarGrid, dataBar, dataBarLabel } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { zero: true };\nconst inputs: string[] = ['-40','-10','0','15','60','100',''];\nconst compute = (v: string): string => (() => { const b = dataBar(v === '' ? null : Number(v), { min: -50, max: 100, zeroBased: s.zero as boolean }); const track = 30; const start = Math.round((b.offset / 100) * track); const len = Math.round((b.width / 100) * track); return '.'.repeat(start) + '#'.repeat(len) + '.'.repeat(Math.max(0, track - start - len)) + ' ' + JSON.stringify(b); })();\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Data Bars\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Value (range -50 to 100)\", width: 260 },\n  { id: 'result', field: 'result', header: \"Bar\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A18-F15',
  title: 'Data Bars',
  description:
    'Numeric cells can show an in-cell bar whose length follows the value, growing from the zero line when values are negative.',
  expectedBehavior:
    'Each bar length is proportional to its value; negative values grow left from the zero line. The number stays readable.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'dataBar',
      description: 'Offset, width and sign of a bar.',
    },
    {
      kind: 'Function',
      name: 'dataBarLabel',
      description: 'Text alternative.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { zero: true };
    const compute = (v: string): string =>
      (() => {
        const b = dataBar(v === '' ? null : Number(v), {
          min: -50,
          max: 100,
          zeroBased: s.zero as boolean,
        });
        const track = 30;
        const start = Math.round((b.offset / 100) * track);
        const len = Math.round((b.width / 100) * track);
        return (
          '.'.repeat(start) +
          '#'.repeat(len) +
          '.'.repeat(Math.max(0, track - start - len)) +
          ' ' +
          JSON.stringify(b)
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
          header: 'Value (range -50 to 100)',
          width: 260,
        },
        { id: 'result', field: 'result', header: 'Bar', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Data Bars',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Grow from zero', true, (checked) => {
      s.zero = checked;
      update();
    });
  },
} satisfies Example;
