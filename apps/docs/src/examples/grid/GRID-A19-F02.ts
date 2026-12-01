import { createGrid } from '@warlockcode/warui-core';
import { createPagination } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
    const warnings: string[] = [];
    const api = createGrid({
      batching: 'sync',
      rows: Array.from({ length: 300 }, (_, id) => ({ id: id + 1 })),
      columns: [{ id: 'id', field: 'id' }],
      getRowId: (r) => r.id,
    });
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Page size events');
    const live = doc.createElement('p');
    live.setAttribute('role', 'status');
    live.setAttribute('aria-live', 'polite');
    const alert = doc.createElement('p');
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
      onPageSizeChange: (e) => {
        const item = doc.createElement('li');
        item.textContent = `Page size ${e.previousSize} → ${e.pageSize}`;
        log.append(item);
      },
    });
    alert.textContent = warnings.join('. ');
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Records');
    const body = table.createTBody();
    const label = doc.createElement('label');
    label.textContent = 'Rows per page ';
    const select = doc.createElement('select');
    label.append(select);
    const range = doc.createElement('p');
    const draw = () => {
      body.replaceChildren();
      for (const row of api.getVisibleRows())
        body.insertRow().insertCell().textContent = `Row ${row.id}`;
      const state = pager.getPager();
      range.textContent = `${state.rangeLabel}. ${state.pageLabel}`;
      select.replaceChildren();
      for (const n of state.pageSizeOptions) {
        const o = doc.createElement('option');
        o.value = String(n);
        o.textContent = String(n);
        select.append(o);
      }
      select.value = String(pager.getPageSize());
      label.hidden = !state.pageSizeSelectorVisible;
      live.textContent = pager.getPageSizeAnnouncement();
    };
    select.addEventListener('change', () => {
      pager.setPageSize(Number(select.value));
      draw();
    });
    draw();
    target.append(alert, label, range, table, live, log);
  },
} satisfies Example;
