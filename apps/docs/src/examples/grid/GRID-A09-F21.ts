import type { Example } from '../../lib/examples.js';
import { mountSortDemo, sortSamples, sortColumns } from './_demo/sort-demo.js';

const source =
  "let controller: ReturnType<typeof mountSortDemo>['sort'] | undefined;\nconst { sort, demo } = mountSortDemo(target, sortSamples, sortColumns, {}, {\n  headerExtras: (columnId) => {\n    const menu = document.createElement('select');\n    menu.setAttribute('aria-label', `${columnId} column menu`);\n    for (const [value, text] of [['', 'Menu'], ['asc', 'Sort ascending'], ['desc', 'Sort descending'], ['add', 'Add to sort'], ['clear', 'Clear sort'], ['all', 'Clear all sorts']])\n      menu.add(new Option(text, value));\n    menu.addEventListener('change', () => {\n      const v = menu.value;\n      if (v === 'asc' || v === 'desc') controller?.setSortModel([{ columnId, direction: v }]);\n      else if (v === 'add') controller?.addSort(columnId, 'asc');\n      else if (v) controller?.clearSort(v === 'clear' ? columnId : undefined);\n    });\n    return menu;\n  },\n});\ncontroller = sort;\ndemo.refresh();";

export default {
  featureId: 'GRID-A09-F21',
  title: 'Sorting from the Header Menu',
  description:
    'A header menu offers sort ascending, sort descending, add to sort and clear sort as a discoverable alternative to modifier keys.',
  expectedBehavior: 'Every menu entry changes the sort and the headers.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'addSort',
      description: 'Appends or replaces one key.',
    },
    {
      kind: 'Method',
      name: 'clearSort',
      description: 'Removes one key or all.',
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
    let controller: ReturnType<typeof mountSortDemo>['sort'] | undefined;
    const { sort, demo } = mountSortDemo(
      target,
      sortSamples,
      sortColumns,
      {},
      {
        headerExtras: (columnId) => {
          const menu = document.createElement('select');
          menu.setAttribute('aria-label', `${columnId} column menu`);
          for (const [value, text] of [
            ['', 'Menu'],
            ['asc', 'Sort ascending'],
            ['desc', 'Sort descending'],
            ['add', 'Add to sort'],
            ['clear', 'Clear sort'],
            ['all', 'Clear all sorts'],
          ])
            menu.add(new Option(text, value));
          menu.addEventListener('change', () => {
            const v = menu.value;
            if (v === 'asc' || v === 'desc')
              controller?.setSortModel([{ columnId, direction: v }]);
            else if (v === 'add') controller?.addSort(columnId, 'asc');
            else if (v)
              controller?.clearSort(v === 'clear' ? columnId : undefined);
          });
          return menu;
        },
      },
    );
    controller = sort;
    demo.refresh();
  },
} satisfies Example;
