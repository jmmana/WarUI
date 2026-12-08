import { filterDepth } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const { filters, demo } = mountFilterDemo(target, { maxDepth: 3 });\ntype Node = Parameters<typeof filters.setAdvanced>[0];\nlet tree: Node = { join: 'and', items: [{ field: 'category', type: 'text', op: 'equals', value: 'Office' }] };\nconst view = demo.code('Query tree');\nconst status = demo.output('Builder status', 'ok');\nconst apply = (next: Node) => {\n  try {\n    filters.setAdvanced(next);\n    tree = next;\n    view.textContent = JSON.stringify(next, null, 2);\n    status.textContent = `depth ${filterDepth(next!)}`;\n  } catch (error) {\n    status.textContent = (error as Error).message;\n  }\n};\ndemo.button('Add price > 250', () => apply({ join: 'and', items: [tree!, { field: 'price', type: 'number', op: 'greaterThan', value: 250 }] }));\ndemo.button('Or Kitchen', () => apply({ join: 'or', items: [tree!, { field: 'category', type: 'text', op: 'equals', value: 'Kitchen' }] }));\ndemo.button('Negate', () => apply({ join: 'and', not: true, items: [tree!] }));\napply(tree);";

export default {
  featureId: 'GRID-A10-F23',
  title: 'Visual nested query builder',
  description:
    'Conditions compose into nested AND/OR groups across columns, with NOT and a depth limit.',
  expectedBehavior:
    'Adding conditions, nesting and negating groups changes the rows; the tree is shown.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'setAdvanced',
      description: 'Applies a nested AND, OR, NOT tree.',
    },
    { kind: 'Option', name: 'maxDepth', description: 'Nesting limit.' },
    { kind: 'Method', name: 'filterDepth', description: 'Depth of a tree.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { filters, demo } = mountFilterDemo(target, { maxDepth: 3 });
    type Node = Parameters<typeof filters.setAdvanced>[0];
    let tree: Node = {
      join: 'and',
      items: [
        { field: 'category', type: 'text', op: 'equals', value: 'Office' },
      ],
    };
    const view = demo.code('Query tree');
    const status = demo.output('Builder status', 'ok');
    const apply = (next: Node) => {
      try {
        filters.setAdvanced(next);
        tree = next;
        view.textContent = JSON.stringify(next, null, 2);
        status.textContent = `depth ${filterDepth(next!)}`;
      } catch (error) {
        status.textContent = (error as Error).message;
      }
    };
    demo.button('Add price > 250', () =>
      apply({
        join: 'and',
        items: [
          tree!,
          { field: 'price', type: 'number', op: 'greaterThan', value: 250 },
        ],
      }),
    );
    demo.button('Or Kitchen', () =>
      apply({
        join: 'or',
        items: [
          tree!,
          { field: 'category', type: 'text', op: 'equals', value: 'Kitchen' },
        ],
      }),
    );
    demo.button('Negate', () =>
      apply({ join: 'and', not: true, items: [tree!] }),
    );
    apply(tree);
  },
} satisfies Example;
