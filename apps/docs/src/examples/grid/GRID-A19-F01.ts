import {
  createGrid,
  createPagination,
  type PaginationPosition,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const grid = createGrid({ rows, columns });
const pager = createPagination(grid, { pagination: true, paginationPageSize: 25 });
pager.next();`;

export default {
  featureId: 'GRID-A19-F01',
  title: 'Client-side pagination',
  description: 'Page through 500 generated tickets 25 at a time.',
  expectedBehavior:
    'Only one page of rows renders and the pager reads Rows 1–25 of 500.',
  controls: [
    {
      name: 'pagination',
      label: 'Enable pagination',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'position',
      label: 'Pager position',
      type: 'select',
      default: 'bottom',
      options: [
        { label: 'Top', value: 'top' },
        { label: 'Bottom', value: 'bottom' },
        { label: 'Both', value: 'both' },
      ],
    },
    {
      name: 'pageSize',
      label: 'Page size',
      type: 'number',
      min: 1,
      max: 500,
      default: 25,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'createPagination',
      description: 'Creates client-side pagination for a grid.',
    },
    {
      kind: 'Option',
      name: 'paginationPageSize',
      type: 'number',
      description: 'Rows per page.',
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
    const size = Math.max(1, Math.floor(Number(values.pageSize)) || 25);
    const grid = createGrid({
      batching: 'sync',
      rows: Array.from({ length: 500 }, (_, i) => ({
        id: i + 1,
        subject: `Ticket ${i + 1}`,
      })),
      columns: [
        { id: 'id', field: 'id', header: 'id', width: 120 },
        { id: 'subject', field: 'subject', header: 'subject', width: 260 },
      ],
      getRowId: (row) => row.id,
      defaultColDef: { sortable: true },
    });
    const pager = createPagination(grid, {
      pagination: values.pagination === true,
      paginationPageSize: size,
      paginationPosition: values.position as PaginationPosition,
    });
    const demo = mountGridDemo(target, {
      grid,
      label: 'Tickets',
      selection: 'none',
      editable: [],
      height: 320,
    });
    const navs: (() => void)[] = [];
    const buildNav = () => {
      const nav = demo.root.ownerDocument.createElement('nav');
      nav.setAttribute('aria-label', 'Pagination');
      nav.className = 'wgd-toolbar';
      const status = demo.root.ownerDocument.createElement('span');
      status.setAttribute('role', 'status');
      const defs = [
        ['First page', 'First', () => pager.first(), 'canFirst'],
        ['Previous page', 'Previous', () => pager.previous(), 'canPrevious'],
        ['Next page', 'Next', () => pager.next(), 'canNext'],
        ['Last page', 'Last', () => pager.last(), 'canLast'],
      ] as const;
      const buttons = defs.map(([label, text, run, flag]) => {
        const b = demo.root.ownerDocument.createElement('button');
        b.type = 'button';
        b.className = 'wgd-btn';
        b.textContent = text;
        b.setAttribute('aria-label', label);
        b.addEventListener('click', () => {
          if (pager.getPager()[flag]) {
            run();
            update();
          }
        });
        return { b, flag };
      });
      nav.append(...buttons.map(({ b }) => b), status);
      navs.push(() => {
        const state = pager.getPager();
        status.textContent = `${state.rangeLabel} · ${state.pageLabel}`;
        for (const { b, flag } of buttons)
          b.setAttribute('aria-disabled', String(!state[flag]));
      });
      return nav;
    };
    const update = () => {
      for (const n of navs) n();
      demo.refresh();
    };
    const state = pager.getPager();
    const top = state.visible && state.position !== 'bottom';
    const bottom = state.visible && state.position !== 'top';
    if (top) demo.toolbar.append(buildNav());
    if (bottom) demo.panel.append(buildNav());
    update();
  },
} satisfies Example;
