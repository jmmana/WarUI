import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target);\nlet child = false;\ne.demo.toggle('Insert as child', false, (on) => (child = on));\ne.demo.button('Insert row below', () => {\n  const at = e.store.rows().findIndex((r) => r.id === e.active().id);\n  const row = e.store.add({ name: child ? '↳ New child' : 'New row', company: '', age: 18, gender: '', email: '' }, at + 1);\n  e.log.add('rowAddStart');\n  e.start(row.id, 'name');\n});\ne.demo.button('Cancel new row', () => {\n  e.close();\n  e.store.undo();\n});";

export default {
  featureId: 'GRID-A14-F46',
  title: 'Insert a new row below a chosen row',
  description:
    'The add-row editor can open directly below a given row (by id or index) instead of at the top or bottom, or as a child of that row in tree grids. Keyboard shortcuts (Alt+Plus for sibling, Alt+Shift+Plus for child) and a context-menu item start it from the focused row.',
  expectedBehavior:
    'The editor row appears under the focused row (or indented as a child); saving inserts the record there; cancel removes it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'beginAddRowById(id, { asChild })',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'beginAddRowByIndex(index, { asChild })',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'rowAddStart',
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
    const e = mountEditDemo(target);
    let child = false;
    e.demo.toggle('Insert as child', false, (on) => (child = on));
    e.demo.button('Insert row below', () => {
      const at = e.store.rows().findIndex((r) => r.id === e.active().id);
      const row = e.store.add(
        {
          name: child ? '↳ New child' : 'New row',
          company: '',
          age: 18,
          gender: '',
          email: '',
        },
        at + 1,
      );
      e.log.add('rowAddStart');
      e.start(row.id, 'name');
    });
    e.demo.button('Cancel new row', () => {
      e.close();
      e.store.undo();
    });
  },
} satisfies Example;
