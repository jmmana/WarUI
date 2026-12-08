import { createSetFilterModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo, filterRows } from './_demo/filter-demo.js';

const source =
  "const { filters, demo } = mountFilterDemo(target);\nconst values = createSetFilterModel(filterRows.map((row) => row.product ?? ''));\nconst list = demo.box('Values');\nconst draw = () => {\n  list.replaceChildren(\n    ...values.getVisible().map((value) => {\n      const label = document.createElement('label');\n      const check = document.createElement('input');\n      check.type = 'checkbox';\n      check.checked = values.isChecked(value);\n      check.addEventListener('change', () => {\n        values.setChecked(value, check.checked);\n        apply();\n      });\n      label.append(check, value || '(empty)');\n      return label;\n    }),\n  );\n};\nconst apply = () => filters.setColumn('product', { field: 'product', type: 'set', op: 'in', value: values.getSelected() });\ndemo.input('Search values', { type: 'search' }, (text) => {\n  values.search(text);\n  draw();\n});\nfor (const [label, on] of [['Check results', true], ['Uncheck results', false]] as const)\n  demo.button(label, () => {\n    values.selectAllResults(on);\n    draw();\n    apply();\n  });\ndraw();";

export default {
  featureId: 'GRID-A10-F10',
  title: 'Search within the set filter list',
  description:
    "A search box inside the set filter narrows the checkbox list. 'Select all search results' acts only on the visible matches. This makes set filters practical for columns with hundreds of values.",
  expectedBehavior:
    'Search narrows the checklist; checking or unchecking affects only those results.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Method', name: 'search', description: 'Narrows the value list.' },
    {
      kind: 'Method',
      name: 'selectAllResults',
      description: 'Acts only on the visible values.',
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
    const { filters, demo } = mountFilterDemo(target);
    const values = createSetFilterModel(
      filterRows.map((row) => row.product ?? ''),
    );
    const list = demo.box('Values');
    const draw = () => {
      list.replaceChildren(
        ...values.getVisible().map((value) => {
          const label = document.createElement('label');
          const check = document.createElement('input');
          check.type = 'checkbox';
          check.checked = values.isChecked(value);
          check.addEventListener('change', () => {
            values.setChecked(value, check.checked);
            apply();
          });
          label.append(check, value || '(empty)');
          return label;
        }),
      );
    };
    const apply = () =>
      filters.setColumn('product', {
        field: 'product',
        type: 'set',
        op: 'in',
        value: values.getSelected(),
      });
    demo.input('Search values', { type: 'search' }, (text) => {
      values.search(text);
      draw();
    });
    for (const [label, on] of [
      ['Check results', true],
      ['Uncheck results', false],
    ] as const)
      demo.button(label, () => {
        values.selectAllResults(on);
        draw();
        apply();
      });
    draw();
  },
} satisfies Example;
