import { mountGridDemo } from './_demo/index.js';
import { semanticGridSearch } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, semanticGridSearch } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const rows = ['car', 'automobile', 'banana'];\n    const scores: Record<string, number> = { car: 0.9, automobile: 0.95, banana: 0.1 };\n    const ok = await semanticGridSearch(rows, 'vehicle', { score: (r) => Promise.resolve(scores[r] ?? 0), text: (r) => r });\n    const fallback = await semanticGridSearch(rows, 'ban', { score: () => Promise.reject(new Error('offline')), text: (r) => r });\n    const pairs: [string, string][] = [\n      ['Semantic', ok.join(', ')],\n      ['Fallback after error', fallback.join(', ')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Optional semantic matcher\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A10-F53',
  title: 'Optional semantic matcher',
  description:
    'An injected scorer ranks rows by meaning and plain search takes over on error.',
  expectedBehavior:
    'Scores above the minimum rank first and failures fall back to text search.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'semanticGridSearch',
      description:
        'Optional semantic matcher: scores rows with an injected function; errors fall back to plain text search.',
    },
  ],
  sources: gridSources(snippet),
  async render(target) {
    const rows = ['car', 'automobile', 'banana'];
    const scores: Record<string, number> = {
      car: 0.9,
      automobile: 0.95,
      banana: 0.1,
    };
    const ok = await semanticGridSearch(rows, 'vehicle', {
      score: (r) => Promise.resolve(scores[r] ?? 0),
      text: (r) => r,
    });
    const fallback = await semanticGridSearch(rows, 'ban', {
      score: () => Promise.reject(new Error('offline')),
      text: (r) => r,
    });
    const pairs: [string, string][] = [
      ['Semantic', ok.join(', ')],
      ['Fallback after error', fallback.join(', ')],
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
      label: 'Optional semantic matcher',
    });
    void demo;
  },
} satisfies Example;
