import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nconst column = c.picker('Column');\nlet n = 0;\nc.demo.button('Insert column after', () => {\n  n += 1;\n  c.layout.insert({ id: `extra${n}`, header: `New ${n}`, width: 110 }, c.layout.all().findIndex((x) => x.id === column.value) + 1);\n});\nc.demo.button('Remove column', () => c.layout.remove(column.value));";

export default {
  featureId: 'GRID-A08-F38',
  title: 'Insert and remove columns from menus',
  description:
    'Structural commands create or remove columns relative to a header and pass through application validation. The model update reconciles saved column state and dependent queries.',
  expectedBehavior:
    'Insertion places a new unique column at the requested logical position.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'insertColumn()',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'removeColumn()',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'canChangeColumns',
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
    const c = mountColumnDemo(target);
    const column = c.picker('Column');
    let n = 0;
    c.demo.button('Insert column after', () => {
      n += 1;
      c.layout.insert(
        { id: `extra${n}`, header: `New ${n}`, width: 110 },
        c.layout.all().findIndex((x) => x.id === column.value) + 1,
      );
    });
    c.demo.button('Remove column', () => c.layout.remove(column.value));
  },
} satisfies Example;
