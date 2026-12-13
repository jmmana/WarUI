import { mountGridDemo } from './_demo/index.js';
import { createAiCellEngine } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createAiCellEngine } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const none = createAiCellEngine();\n    const engine = createAiCellEngine((p) => Promise.resolve(p.toUpperCase()));\n    const prompt = engine.expand('classify $name', { name: 'Ada' });\n    const pairs: [string, string][] = [\n      ['Provider registered', `${String(none.available)} / ${String(engine.available)}`],\n      ['Expanded prompt', prompt],\n      ['Stale after edit', String((engine.markFieldEdited('A1'), engine.isStale('A1')))],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Opt-in AI cell formulas with app-provided backend\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F27',
  title: 'Opt-in AI cell formulas with app-provided backend',
  description:
    'AI formulas exist only with a registered provider, replace $field tokens, cache identical prompts and map errors to a value.',
  expectedBehavior:
    'Without a provider the function is unavailable and field tokens expand per row.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createAiCellEngine',
      description:
        'AI cell formulas: absent without a provider, $field substitution, caching, stale marking, error values.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const none = createAiCellEngine();
    const engine = createAiCellEngine((p) => Promise.resolve(p.toUpperCase()));
    const prompt = engine.expand('classify $name', { name: 'Ada' });
    const pairs: [string, string][] = [
      [
        'Provider registered',
        `${String(none.available)} / ${String(engine.available)}`,
      ],
      ['Expanded prompt', prompt],
      [
        'Stale after edit',
        String((engine.markFieldEdited('A1'), engine.isStale('A1'))),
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
      label: 'Opt-in AI cell formulas with app-provided backend',
    });
    void demo;
  },
} satisfies Example;
