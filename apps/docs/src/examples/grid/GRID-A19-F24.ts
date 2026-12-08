import { pageStateToQuery, queryToPageState } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountPageDemo } from './_demo/page-demo.js';

const source =
  "const { pager, demo, update } = mountPageDemo(target, { paging: { paginationPageSize: 25 } });\nconst box = demo.input('Query', { type: 'text', value: 'page=3&size=50' }, () => {});\ndemo.button('Save', () => (box.value = pageStateToQuery(pager.getState())));\ndemo.button('Restore', () => {\n  const saved = queryToPageState(box.value);\n  if (saved.pageSize) pager.setPageSize(saved.pageSize);\n  if (saved.pageIndex !== undefined) pager.goToPage(saved.pageIndex);\n  update();\n});";

export default {
  featureId: 'GRID-A19-F24',
  title: 'Pagination and scroll state persistence',
  description:
    'Serialises the page index, page size and infinite-scroll position into a state object or URL, and restores it on load. Users can bookmark, share or return to the exact place they left.',
  expectedBehavior:
    'Save, change page and restore: the same page and size come back.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'pageStateToQuery',
      description: 'Serialises page and size.',
    },
    {
      kind: 'Method',
      name: 'queryToPageState',
      description: 'Restores them, ignoring invalid values.',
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
    const { pager, demo, update } = mountPageDemo(target, {
      paging: { paginationPageSize: 25 },
    });
    const box = demo.input(
      'Query',
      { type: 'text', value: 'page=3&size=50' },
      () => {},
    );
    demo.button('Save', () => (box.value = pageStateToQuery(pager.getState())));
    demo.button('Restore', () => {
      const saved = queryToPageState(box.value);
      if (saved.pageSize) pager.setPageSize(saved.pageSize);
      if (saved.pageIndex !== undefined) pager.goToPage(saved.pageIndex);
      update();
    });
  },
} satisfies Example;
