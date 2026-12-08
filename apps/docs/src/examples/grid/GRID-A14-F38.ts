import type { Example } from '../../lib/examples.js';
import { mountEditDemo } from './_demo/edit-demo.js';

const source =
  "const e = mountEditDemo(target);\nlet where = 'first';\ne.demo.select('New row position', [['first', 'First'], ['last', 'Last'], ['viewport', 'Top of viewport']], (v) => (where = v));\ne.demo.button('Add row', () => {\n  const top = Math.floor(e.gridEl.scrollTop / 34);\n  const index = where === 'first' ? 0 : where === 'last' ? e.store.rows().length : top;\n  const row = e.store.add({ name: 'New person', company: '', age: 18, gender: '', email: '' }, index);\n  e.demo.view.scrollToRow(index);\n  e.log.add(`added ${row.id} at ${index + 1}`);\n});";

export default {
  featureId: 'GRID-A14-F38',
  title: 'Configurable new-row insert position',
  description:
    'New rows can be placed first or last in the data, at the top or bottom of the current page, or at the top or bottom of the viewport. Placement is a display rule: the grid scrolls to and focuses the new row, while sorting is suspended for that row until it is saved. This also covers the page-aware placement ideas listed in later parts.',
  expectedBehavior:
    'The new row appears in the chosen place, focused and highlighted; overflow rows move to the next page.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'newRowPosition',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'addRow(data, { position })',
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
    let where = 'first';
    e.demo.select(
      'New row position',
      [
        ['first', 'First'],
        ['last', 'Last'],
        ['viewport', 'Top of viewport'],
      ],
      (v) => (where = v),
    );
    e.demo.button('Add row', () => {
      const top = Math.floor(e.gridEl.scrollTop / 34);
      const index =
        where === 'first' ? 0 : where === 'last' ? e.store.rows().length : top;
      const row = e.store.add(
        { name: 'New person', company: '', age: 18, gender: '', email: '' },
        index,
      );
      e.demo.view.scrollToRow(index);
      e.log.add(`added ${row.id} at ${index + 1}`);
    });
  },
} satisfies Example;
