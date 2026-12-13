import { mountGridDemo } from './_demo/index.js';
import { createFormulaRecalcController } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createFormulaRecalcController } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const log: string[] = [];\n    const auto = createFormulaRecalcController({ volatile: new Set(['NOW']), recalc: (c) => log.push(c.join('+')) });\n    auto.batchUpdate(() => {\n      auto.markChanged('A1');\n      auto.markChanged('B1');\n    });\n    auto.tick();\n    const manual = createFormulaRecalcController({ mode: 'manual', volatile: new Set(), recalc: () => undefined });\n    manual.markChanged('A1');\n    const pairs: [string, string][] = [\n      ['Recalculations', log.join(' | ')],\n      ['Manual pending', String(manual.pendingCount)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Volatile functions and recalculation triggers\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A13-F13',
  title: 'Volatile functions and recalculation triggers',
  description:
    'Volatile cells recompute on a tick, batch updates recalculate once and manual mode waits for a request.',
  expectedBehavior:
    'A batch of two edits causes one recalculation and manual mode queues until calculated.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createFormulaRecalcController',
      description:
        'Recalculation scheduler: volatile cells recompute on triggers, suspended state queues work.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const log: string[] = [];
    const auto = createFormulaRecalcController({
      volatile: new Set(['NOW']),
      recalc: (c) => log.push(c.join('+')),
    });
    auto.batchUpdate(() => {
      auto.markChanged('A1');
      auto.markChanged('B1');
    });
    auto.tick();
    const manual = createFormulaRecalcController({
      mode: 'manual',
      volatile: new Set(),
      recalc: () => undefined,
    });
    manual.markChanged('A1');
    const pairs: [string, string][] = [
      ['Recalculations', log.join(' | ')],
      ['Manual pending', String(manual.pendingCount)],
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
      label: 'Volatile functions and recalculation triggers',
    });
    void demo;
  },
} satisfies Example;
