import type { Example } from '../../lib/examples.js';
import { pageRows } from './_demo/page-demo.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let page = 0;\nconst { grid, selection, demo } = mountSelectDemo(target, { rows: pageRows.slice(0, 20) });\nconst fetchPage = () => Promise.resolve(pageRows.slice(page * 20, page * 20 + 20).map((row) => ({ ...row })));\nconst reload = () =>\n  void fetchPage().then((rows) => {\n    grid.setRows(rows);\n    demo.refresh();\n  });\ndemo.button('Select 3 and 4', () => selection.set(['3', '4']));\ndemo.button('Reload', reload);\ndemo.button('Other page', () => {\n  page = 1 - page;\n  reload();\n});";

export default {
  featureId: 'GRID-A11-F21',
  title: 'Selection with remote data and server reloads',
  description:
    "Preserves the selection by stable row keys when data is reloaded from a server, including server-side paging and filtering. It supports a compact 'all except' model for selecting very large remote data sets that are not fully loaded. The application can send this model to the server for bulk operations.",
  expectedBehavior:
    'Reloading the server page keeps the same records selected even though the objects are new.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'reconcile',
      description: 'Selection by stable key survives reloads.',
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
    let page = 0;
    const { grid, selection, demo } = mountSelectDemo(target, {
      rows: pageRows.slice(0, 20),
    });
    const fetchPage = () =>
      Promise.resolve(
        pageRows.slice(page * 20, page * 20 + 20).map((row) => ({ ...row })),
      );
    const reload = () =>
      void fetchPage().then((rows) => {
        grid.setRows(rows);
        demo.refresh();
      });
    demo.button('Select 3 and 4', () => selection.set(['3', '4']));
    demo.button('Reload', reload);
    demo.button('Other page', () => {
      page = 1 - page;
      reload();
    });
  },
} satisfies Example;
