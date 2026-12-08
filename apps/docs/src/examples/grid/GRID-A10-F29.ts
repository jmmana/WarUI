import { parseQuickSyntax } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const { filters, demo } = mountFilterDemo(target);\nconst parsed = demo.code('Parsed filter');\nfor (const [field, type, sample] of [['price', 'number', '100..200'], ['product', 'text', '^c']] as const) {\n  const apply = (text: string) => {\n    const node = parseQuickSyntax(field, type, text);\n    filters.setColumn(field, node);\n    parsed.textContent = JSON.stringify(node ?? null);\n  };\n  demo.input(`${field} filter`, { type: 'text', placeholder: sample }, apply);\n}";

export default {
  featureId: 'GRID-A10-F29',
  title: 'Typed quick-filter syntax in the filter row',
  description:
    "Lets power users type compact operators directly into a column's filter input instead of opening an operator menu: `a,b` matches either term (OR), `a&b` requires both (AND), `!a` excludes rows that contain the term and `=a` requires an exact match. The text is parsed into the same filter model as the menu-driven operators (F02, F08), so filter chips, saved views and the query AST see an ordinary condition list. This…",
  expectedBehavior:
    'Compact operators typed in a column input filter that column.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'parseQuickSyntax',
      description: '>10, <=5, 1..9, =x, !x, ^a, a$, blank.',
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
    const parsed = demo.code('Parsed filter');
    for (const [field, type, sample] of [
      ['price', 'number', '100..200'],
      ['product', 'text', '^c'],
    ] as const) {
      const apply = (text: string) => {
        const node = parseQuickSyntax(field, type, text);
        filters.setColumn(field, node);
        parsed.textContent = JSON.stringify(node ?? null);
      };
      demo.input(
        `${field} filter`,
        { type: 'text', placeholder: sample },
        apply,
      );
    }
  },
} satisfies Example;
