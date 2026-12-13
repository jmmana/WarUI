import { mountGridDemo } from './_demo/index.js';
import { createGridDocsAssistant } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridDocsAssistant } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const a = createGridDocsAssistant({ enabled: true, sources: [{ id: 'sorting', title: 'Sorting', text: 'Click a header to sort rows' }] });\n    const pairs: [string, string][] = [\n      ['Disabled by default', String(createGridDocsAssistant({ sources: [] }).ask('x') === undefined)],\n      ['Sources for \"sort rows\"', a.ask('how do I sort rows')?.sources.join(', ') ?? ''],\n      ['Unknown question', a.ask('quantum zebra')?.answer ?? ''],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"Docs assistant\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-A30-F34',
  title: 'Docs assistant',
  description:
    'The assistant is opt-in, answers from retrieved sources and cites them.',
  expectedBehavior:
    'It cites the matching page and admits when nothing matches.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridDocsAssistant',
      description:
        'Opt-in docs assistant: disabled by default, answers only from retrieved sources and cites them.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const a = createGridDocsAssistant({
      enabled: true,
      sources: [
        {
          id: 'sorting',
          title: 'Sorting',
          text: 'Click a header to sort rows',
        },
      ],
    });
    const pairs: [string, string][] = [
      [
        'Disabled by default',
        String(createGridDocsAssistant({ sources: [] }).ask('x') === undefined),
      ],
      [
        'Sources for "sort rows"',
        a.ask('how do I sort rows')?.sources.join(', ') ?? '',
      ],
      ['Unknown question', a.ask('quantum zebra')?.answer ?? ''],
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
      label: 'Docs assistant',
    });
    void demo;
  },
} satisfies Example;
