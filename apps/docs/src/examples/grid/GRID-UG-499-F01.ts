import { mountGridDemo } from './_demo/index.js';
import { createGridFaq } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { gridSources } from '../../lib/grid-snippet.js';

interface Row {
  id: string;
  input: string;
  result: string;
}

const snippet =
  "import { defineWarGrid, createGridFaq } from '@warlockcode/warui-core';\n\ndefineWarGrid();\n\n    const faq = createGridFaq([{ id: 'sorting', question: 'How do I sort?', answer: 'Click a header.' }, { id: 'pinning', question: 'Can I pin columns?', answer: 'Yes, drag to the edge.' }]);\n    const pairs: [string, string][] = [\n      ['Search \"pin\"', faq.search('pin').map((e) => e.question).join(', ')],\n      ['Anchor', faq.anchor('sorting')],\n    ];\n\nconst grid = document.createElement('war-grid');\ngrid.label = \"FAQ page\";\ngrid.columns = [\n  { id: 'input', field: 'input', header: 'Case', width: 260 },\n  { id: 'result', field: 'result', header: 'Outcome', width: 340 },\n];\ngrid.rowData = pairs.map(([input, result], i) => ({ id: String(i + 1), input, result }));\ngrid.height = 320;\ntarget.append(grid);\n";

export default {
  featureId: 'GRID-UG-499-F01',
  title: 'FAQ page',
  description: 'Questions search by every word and link to stable anchors.',
  expectedBehavior: 'Search narrows to matching questions.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridFaq',
      description:
        'Searchable FAQ with stable anchors; unknown ids resolve to undefined.',
    },
  ],
  sources: gridSources(snippet),
  render(target) {
    const faq = createGridFaq([
      { id: 'sorting', question: 'How do I sort?', answer: 'Click a header.' },
      {
        id: 'pinning',
        question: 'Can I pin columns?',
        answer: 'Yes, drag to the edge.',
      },
    ]);
    const pairs: [string, string][] = [
      [
        'Search "pin"',
        faq
          .search('pin')
          .map((e) => e.question)
          .join(', '),
      ],
      ['Anchor', faq.anchor('sorting')],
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
      label: 'FAQ page',
    });
    void demo;
  },
} satisfies Example;
