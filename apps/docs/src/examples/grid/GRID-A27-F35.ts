import { mountGridDemo } from './_demo/index.js';
import { createLocalLlmAdapter } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createLocalLlmAdapter } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const engine = {\n      load: (_m: string, p: (n: number) => void) => {\n        p(1);\n        return Promise.resolve();\n      },\n      generate: (s: string) => Promise.resolve(`local answer to: ${s}`),\n    };\n    const adapter = createLocalLlmAdapter({ model: 'tiny', engine });\n    const pairs: [string, string][] = [\n      ['Adapter', adapter.name],\n      ['Loaded before click', String(adapter.loaded)],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"In-browser local LLM provider\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A27-F35',
  title: 'In-browser local LLM provider',
  description:
    'The local adapter downloads the model only after load() and then answers without network calls.',
  expectedBehavior:
    'Completion is refused until load runs and then answers locally.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createLocalLlmAdapter',
      description:
        'Local adapter with the same interface as remote ones; the download starts only on load().',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const engine = {
      load: (_m: string, p: (n: number) => void) => {
        p(1);
        return Promise.resolve();
      },
      generate: (s: string) => Promise.resolve(`local answer to: ${s}`),
    };
    const adapter = createLocalLlmAdapter({ model: 'tiny', engine });
    const pairs: [string, string][] = [
      ['Adapter', adapter.name],
      ['Loaded before click', String(adapter.loaded)],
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
      label: 'In-browser local LLM provider',
    });
    void demo;
  },
} satisfies Example;
