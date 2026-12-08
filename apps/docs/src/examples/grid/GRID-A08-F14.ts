import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nlet search = '';\nconst list = c.demo.box('Chooser');\nconst rows = target.ownerDocument.createElement('div');\nc.demo.input('Search columns', { type: 'search' }, (text) => {\n  search = text;\n  c.render();\n});\nc.demo.button('Show all found', () => c.layout.setVisible(c.layout.chooserItems(search).map((x) => x.id), true, 'chooser'));\nc.demo.button('Hide all found', () => c.layout.setVisible(c.layout.chooserItems(search).map((x) => x.id), false, 'chooser'));\nlist.append(rows);\nc.after(() =>\n  rows.replaceChildren(\n    ...c.layout.chooserItems(search).map((x) => {\n      const button = target.ownerDocument.createElement('button');\n      button.type = 'button';\n      button.className = 'wgd-btn';\n      button.textContent = `Move ${x.header} up`;\n      button.addEventListener('click', () => c.layout.move(x.id, c.layout.all().findIndex((y) => y.id === x.id) - 1, 'chooser'));\n      return button;\n    }),\n  ),\n);";

export default {
  featureId: 'GRID-A08-F14',
  title: 'Column Chooser Search, Bulk Actions and Reorder',
  description:
    'The chooser panel adds a filter box, select-all and reset actions, and drag or keyboard reordering inside the list. This makes managing wide grids with dozens of columns efficient.',
  expectedBehavior:
    'Search filters the list with case- and diacritic-insensitive matching on the label. The select-all checkbox acts only on the filtered results and shows an indeterminate state when some are selected. Reordering in the list moves the grid columns. Reset restores the initial definition state.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.columnChooser.search',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.columnChooser.bulkActions',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.columnChooser.allowReorder',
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
    let search = '';
    const list = c.demo.box('Chooser');
    const rows = target.ownerDocument.createElement('div');
    c.demo.input('Search columns', { type: 'search' }, (text) => {
      search = text;
      c.render();
    });
    c.demo.button('Show all found', () =>
      c.layout.setVisible(
        c.layout.chooserItems(search).map((x) => x.id),
        true,
        'chooser',
      ),
    );
    c.demo.button('Hide all found', () =>
      c.layout.setVisible(
        c.layout.chooserItems(search).map((x) => x.id),
        false,
        'chooser',
      ),
    );
    list.append(rows);
    c.after(() =>
      rows.replaceChildren(
        ...c.layout.chooserItems(search).map((x) => {
          const button = target.ownerDocument.createElement('button');
          button.type = 'button';
          button.className = 'wgd-btn';
          button.textContent = `Move ${x.header} up`;
          button.addEventListener('click', () =>
            c.layout.move(
              x.id,
              c.layout.all().findIndex((y) => y.id === x.id) - 1,
              'chooser',
            ),
          );
          return button;
        }),
      ),
    );
  },
} satisfies Example;
