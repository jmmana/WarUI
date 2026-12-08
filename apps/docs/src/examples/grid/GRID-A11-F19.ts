import type { Example } from '../../lib/examples.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "const { selection, pager, demo, update } = mountSelectDemo(target, { paging: { paginationPageSize: 10 } });\ndemo.button('Select 2 and 5', () => selection.set(['2', '5']));\ndemo.button('Next page', () => {\n  pager.next();\n  update();\n});\ndemo.button('Previous page', () => {\n  pager.previous();\n  update();\n});";

export default {
  featureId: 'GRID-A11-F19',
  title: 'Selection preserved across paging',
  description:
    "Keeps selected rows selected when the user moves between pages, so the selection is a data-set-level concept rather than a page-level one. A badge shows the total selected count across pages. A 'Show selected only' view helps users review their choices.",
  expectedBehavior:
    'Rows selected on page 1 are still selected after paging away and back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'getSelectedIds',
      description: 'The selection is keyed by row id, not by page.',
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
    const { selection, pager, demo, update } = mountSelectDemo(target, {
      paging: { paginationPageSize: 10 },
    });
    demo.button('Select 2 and 5', () => selection.set(['2', '5']));
    demo.button('Next page', () => {
      pager.next();
      update();
    });
    demo.button('Previous page', () => {
      pager.previous();
      update();
    });
  },
} satisfies Example;
