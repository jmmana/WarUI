import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const { filters, demo } = mountFilterDemo(target, { maxConditions: 3 });\nlet join: 'and' | 'or' = 'and';\nconst items = [\n  { field: 'price', type: 'number', op: 'greaterThan', value: 100 },\n  { field: 'price', type: 'number', op: 'lessThan', value: 200 },\n];\nconst message = demo.output('Condition status', '2 conditions');\nconst apply = () => {\n  try {\n    filters.setColumn('price', { join, items: [...items] });\n    message.textContent = `${items.length} conditions, ${join}`;\n  } catch (error) {\n    items.pop();\n    message.textContent = (error as Error).message;\n  }\n};\ndemo.select('Join', [['and', 'AND'], ['or', 'OR']], (value) => {\n  join = value as 'and';\n  apply();\n});\ndemo.button('Add equals 0', () => {\n  items.push({ field: 'price', type: 'number', op: 'equals', value: 0 });\n  apply();\n});\napply();";

export default {
  featureId: 'GRID-A10-F08',
  title: 'Multiple conditions per column with AND/OR',
  description:
    "A single column filter can hold several conditions combined with AND or OR, up to a configurable maximum. This covers common needs such as 'less than 10 OR greater than 90' without opening the query builder.",
  expectedBehavior:
    'Two price conditions combine with AND or OR; a fourth is refused.',
  status: 'experimental',
  controls: [],
  api: [
    { kind: 'Option', name: 'join', description: 'and or or.' },
    {
      kind: 'Option',
      name: 'maxConditions',
      description: 'Upper limit per column.',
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
    const { filters, demo } = mountFilterDemo(target, { maxConditions: 3 });
    let join: 'and' | 'or' = 'and';
    const items = [
      { field: 'price', type: 'number', op: 'greaterThan', value: 100 },
      { field: 'price', type: 'number', op: 'lessThan', value: 200 },
    ];
    const message = demo.output('Condition status', '2 conditions');
    const apply = () => {
      try {
        filters.setColumn('price', { join, items: [...items] });
        message.textContent = `${items.length} conditions, ${join}`;
      } catch (error) {
        items.pop();
        message.textContent = (error as Error).message;
      }
    };
    demo.select(
      'Join',
      [
        ['and', 'AND'],
        ['or', 'OR'],
      ],
      (value) => {
        join = value as 'and';
        apply();
      },
    );
    demo.button('Add equals 0', () => {
      items.push({ field: 'price', type: 'number', op: 'equals', value: 0 });
      apply();
    });
    apply();
  },
} satisfies Example;
