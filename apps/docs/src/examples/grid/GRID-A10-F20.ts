import { parseQuickSyntax } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "let draw = () => {};\nconst { filters, demo } = mountFilterDemo(target, { onChange: () => draw() });\nconst bar = demo.box('Active filters');\ndraw = () =>\n  bar.replaceChildren(\n    ...filters.getChips().map((chip) => {\n      const button = document.createElement('button');\n      button.type = 'button';\n      button.className = 'wgd-btn';\n      button.textContent = `${chip.label} ×`;\n      button.setAttribute('aria-label', `Remove filter ${chip.label}`);\n      button.addEventListener('click', () => filters.removeChip(chip.key));\n      return button;\n    }),\n  );\nconst add = () => {\n  filters.setColumn('price', parseQuickSyntax('price', 'number', '>100'));\n  filters.setQuick('office');\n};\ndemo.button('Add filters', add);\ndemo.button('Clear all', () => filters.clear());\nadd();";

export default {
  featureId: 'GRID-A10-F20',
  title: 'Filter status chips',
  description:
    "A chip bar summarizes each active filter (column, quick search, external label) as a removable chip. A 'Clear all' action removes every filter. Chips make the filtered state obvious and reversible with one action.",
  expectedBehavior:
    'Each active filter is a removable chip; Clear all removes them.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getChips',
      description: 'One entry per active filter.',
    },
    { kind: 'Method', name: 'removeChip', description: 'Removes one.' },
    { kind: 'Method', name: 'clear', description: 'Removes all.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    let draw = () => {};
    const { filters, demo } = mountFilterDemo(target, {
      onChange: () => draw(),
    });
    const bar = demo.box('Active filters');
    draw = () =>
      bar.replaceChildren(
        ...filters.getChips().map((chip) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'wgd-btn';
          button.textContent = `${chip.label} ×`;
          button.setAttribute('aria-label', `Remove filter ${chip.label}`);
          button.addEventListener('click', () => filters.removeChip(chip.key));
          return button;
        }),
      );
    const add = () => {
      filters.setColumn('price', parseQuickSyntax('price', 'number', '>100'));
      filters.setQuick('office');
    };
    demo.button('Add filters', add);
    demo.button('Clear all', () => filters.clear());
    add();
  },
} satisfies Example;
