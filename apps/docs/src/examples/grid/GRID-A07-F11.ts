import type { Example } from '../../lib/examples.js';
import { renderRatingCell } from '@warlockcode/warui-core';
import { mountGridDemo } from './_demo/index.js';

const source =
  "import { renderRatingCell } from '@warlockcode/warui-core';\nimport { mountGridDemo } from './_demo/index.js';\n\n    const rows = Array.from({ length: 40 }, (_, i) => ({\n      id: i,\n      vendor: `Vendor ${i + 1}`,\n      score: (i % 11) / 2,\n    }));\n    let editable = false;\n    const demo = mountGridDemo(target, {\n      label: 'Vendors',\n      data: rows,\n      columns: [\n        { id: 'vendor', field: 'vendor', header: 'Vendor', width: 200 },\n        { id: 'score', field: 'score', header: 'Rating', width: 170 },\n      ],\n      renderCell(host, row, columnId) {\n        if (columnId !== 'score') return false;\n        renderRatingCell(host, row.score, {\n          precision: 0.5,\n          label: `${row.vendor} rating`,\n          ...(editable && {\n            onCommit: (value: number) => {\n              row.score = value;\n              saved.value = `${row.vendor}: ${value}`;\n            },\n          }),\n        });\n        return true;\n      },\n    });\n    const saved = demo.output('Committed rating', 'Nothing committed yet');\n    demo.toggle('Editable', false, (on) => {\n      editable = on;\n      demo.view.refresh();\n    });";

export default {
  featureId: 'GRID-A07-F11',
  title: 'Rating column type',
  description:
    "`type: 'rating'` displays a numeric score as stars or another icon set, with half or fractional precision. When the column is editable, users can set a rating by click or keyboard.",
  expectedBehavior:
    'Stars show each vendor score to half precision. Turn on editing, then click a star or use the arrow keys and Enter; hovering only previews.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'type',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: "'rating'",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'max',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'precision',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const rows = Array.from({ length: 40 }, (_, i) => ({
      id: i,
      vendor: `Vendor ${i + 1}`,
      score: (i % 11) / 2,
    }));
    let editable = false;
    const demo = mountGridDemo(target, {
      label: 'Vendors',
      data: rows,
      columns: [
        { id: 'vendor', field: 'vendor', header: 'Vendor', width: 200 },
        { id: 'score', field: 'score', header: 'Rating', width: 170 },
      ],
      renderCell(host, row, columnId) {
        if (columnId !== 'score') return false;
        renderRatingCell(host, row.score, {
          precision: 0.5,
          label: `${row.vendor} rating`,
          ...(editable && {
            onCommit: (value: number) => {
              row.score = value;
              saved.value = `${row.vendor}: ${value}`;
            },
          }),
        });
        return true;
      },
    });
    const saved = demo.output('Committed rating', 'Nothing committed yet');
    demo.toggle('Editable', false, (on) => {
      editable = on;
      demo.view.refresh();
    });
  },
} satisfies Example;
