import { createGrid } from '@warlockcode/warui-core';
import { createPagination } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const pager = createPagination(grid, {
  pagination: true,
  paginationPageSize: 25,
  paginationPageSizeOptions: [10, 25, 50, 100],
  onPageSizeChange: (e) => log(e),
});`;

export default {
  featureId: 'GRID-A19-F02',
  title: 'Page size selector',
  description: 'Let users choose how many rows each page shows.',
  expectedBehavior:
    'Changing the size keeps the first visible row in view when anchor preservation is on.',
  controls: [
    {
      name: 'options',
      label: 'Page size options',
      type: 'text',
      default: '10,25,50,100',
    },
    {
      name: 'selector',
      label: 'Show selector',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'preserve',
      label: 'Preserve anchor row',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'paginationPageSizeOptions',
      description: 'Sizes offered by the selector.',
    },
    {
      kind: 'Property',
      name: 'paginationPageSizeSelector',
      description: 'Shows or hides the selector.',
    },
    {
      kind: 'Property',
      name: 'paginationPageSize',
      description: 'Initial page size.',
    },
    {
      kind: 'Property',
      name: 'onPageSizeChange',
      description: 'Fires with the old and new size.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const warnings: string[] = [];
    const api = createGrid({
      batching: 'sync',
      rows: Array.from({ length: 500 }, (_, id) => ({ id: id + 1 })),
      columns: [
        {
          id: 'id',
          field: 'id',
          header: 'Record',
          width: 240,
          valueFormatter: (value: unknown) => `Row ${String(value)}`,
        },
      ],
      getRowId: (r) => r.id,
    });
    const demo = mountGridDemo(target, {
      grid: api,
      label: 'Records',
      selection: 'none',
      editable: [],
      height: 300,
    });
    const log = demo.log('Page size events', 'Page size events');
    const range = demo.output('Page range', '', 'Page');
    const live = demo.output('Page size announcement', '', 'Announcement');
    const alert = demo.output('Pager warnings', '', 'Warnings');
    const pager = createPagination(api, {
      pagination: true,
      paginationPageSize: 25,
      pageIndex: 2,
      preserveAnchorRow: values.preserve === true,
      paginationPageSizeSelector: values.selector === true,
      paginationPageSizeOptions: String(values.options)
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean)
        .map(Number),
      onWarning: (m) => warnings.push(m),
      onPageSizeChange: (e) =>
        log.add(`Page size ${e.previousSize} → ${e.pageSize}`),
    });
    alert.value = warnings.join('. ');
    const state = pager.getPager();
    const select = demo.select(
      'Rows per page',
      state.pageSizeOptions.map((n) => [String(n), String(n)] as const),
      (value) => {
        pager.setPageSize(Number(value));
        draw();
      },
      String(pager.getPageSize()),
    );
    const draw = () => {
      const now = pager.getPager();
      range.value = `${now.rangeLabel}. ${now.pageLabel}`;
      select.value = String(pager.getPageSize());
      const wrap = select.closest('label');
      if (wrap) wrap.hidden = !now.pageSizeSelectorVisible;
      live.value = pager.getPageSizeAnnouncement();
      demo.refresh();
    };
    draw();
  },
} satisfies Example;
