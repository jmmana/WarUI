import { mountGridDemo } from './_demo/index.js';
import { createStringTable, interpolate } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const inputs: string[] = ['rows', 'selected', 'missing.key'];

const snippet =
  "import { defineWarGrid, createStringTable, interpolate } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\nconst s: Record<string, string | boolean> = { custom: false };\nconst inputs: string[] = ['rows','selected','missing.key'];\nconst compute = (v: string): string => createStringTable({ rows: '{n} rows', selected: '{n} of {total} selected' }, s.custom ? { rows: '{n} registros' } : {}).t(v, { n: 12, total: 40 });\nconst pairs = (): [string, string][] => inputs.map((v): [string, string] => [v, compute(v)]);\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Per-grid string overrides with interpolation\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: \"Key\", width: 260 },\n  { id: 'result', field: 'result', header: \"Text\", width: 300 },\n];\ngrid.rowData = pairs().map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A24-F03',
  title: 'Per-grid string overrides with interpolation',
  description:
    'Each grid can replace any built-in text, with {name} placeholders filled from values.',
  expectedBehavior:
    'Editing the override text changes only that grid; placeholders are filled with the given values.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createStringTable',
      description: 'Base strings plus per-grid overrides.',
    },
    {
      kind: 'Function',
      name: 'interpolate',
      description: 'Fill {name} placeholders.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const s: Record<string, string | boolean> = { custom: false };
    const compute = (v: string): string =>
      createStringTable(
        { rows: '{n} rows', selected: '{n} of {total} selected' },
        s.custom ? { rows: '{n} registros' } : {},
      ).t(v, { n: 12, total: 40 });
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
        { id: 'input', field: 'input', header: 'Key', width: 260 },
        { id: 'result', field: 'result', header: 'Text', width: 300 },
      ],
      gridOptions: { getRowId: (row: Row) => row.id },
      label: 'Per-grid string overrides with interpolation',
    });
    const update = () => demo.grid.setRows(rows());
    demo.toggle('Use Spanish override', false, (checked) => {
      s.custom = checked;
      update();
    });
  },
} satisfies Example;
