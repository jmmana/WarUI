import type {
  Intent,
  RenderFrame,
  RendererAdapter,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  createPeopleGrid,
  mountGridDemo,
  peopleColumns,
} from './_demo/index.js';

const source = `const renderer = {
  role: 'grid',
  connect({ dispatchIntent }) { onSort = sort => dispatchIntent({ type: 'sort', sort }); },
  render(frame) { renderRows(frame.rows); },
};
await api.attachRenderer(renderer);
api.detachRenderer(renderer);`;

function tableAdapter(host: HTMLElement, list: boolean): RendererAdapter {
  const doc = host.ownerDocument;
  let dispatch: ((intent: Intent) => void) | undefined;
  return {
    role: 'grid',
    connect({ dispatchIntent, signal }) {
      dispatch = dispatchIntent;
      host.addEventListener(
        'scroll',
        () => {
          dispatchIntent({
            type: 'scroll',
            top: host.scrollTop,
            left: host.scrollLeft,
          });
        },
        { signal },
      );
    },
    render(frame: RenderFrame) {
      const focused = host.contains(doc.activeElement);
      const root = doc.createElement(list ? 'div' : 'table');
      root.setAttribute('role', 'grid');
      root.style.cssText =
        'inline-size:100%;border-collapse:collapse;font-size:13px';
      root.setAttribute(
        'aria-label',
        list ? 'List renderer' : 'Table renderer',
      );
      const header = doc.createElement(list ? 'div' : 'tr');
      header.setAttribute('role', 'row');
      const width = frame.columns.length;
      for (const column of frame.columns) {
        const label = doc.createElement(list ? 'span' : 'th');
        label.setAttribute('role', 'columnheader');
        label.textContent = column.id;
        label.style.cssText = list
          ? 'display:inline-block;min-inline-size:6rem;padding:4px 8px;font-weight:600'
          : 'padding:4px 8px;text-align:start;font-weight:600';
        header.append(label);
      }
      const headers = doc.createElement(list ? 'div' : 'thead');
      headers.setAttribute('role', 'rowgroup');
      headers.append(header);
      root.append(headers);
      const body = doc.createElement(list ? 'div' : 'tbody');
      body.setAttribute('role', 'rowgroup');
      const cells: HTMLElement[] = [];
      let active = 0;
      const selected = frame.rows
        .filter((row) => row.selected)
        .map((row) => row.id);
      for (const row of frame.rows) {
        const line = doc.createElement(list ? 'div' : 'tr');
        line.setAttribute('role', 'row');
        line.setAttribute('aria-selected', String(row.selected));
        for (const [index, column] of frame.columns.entries()) {
          const cell = doc.createElement(list ? 'span' : 'td');
          cell.setAttribute('role', 'gridcell');
          cell.textContent = String(row.cells[index] ?? '');
          cell.style.cssText = list
            ? 'display:inline-block;min-inline-size:6rem;padding:2px 8px'
            : 'padding:2px 8px';
          cell.tabIndex = -1;
          cell.addEventListener('focus', () =>
            dispatch?.({ type: 'focus', rowId: row.id, columnId: column.id }),
          );
          cell.addEventListener('keydown', (event) => {
            if (!(event instanceof KeyboardEvent)) return;
            const index = cells.indexOf(cell);
            let next = index;
            switch (event.key) {
              case 'ArrowDown':
                next += width;
                break;
              case 'ArrowUp':
                next -= width;
                break;
              case 'ArrowRight':
                next = Math.min(index + 1, index - (index % width) + width - 1);
                break;
              case 'ArrowLeft':
                next = Math.max(index - 1, index - (index % width));
                break;
              case 'Home':
                next = event.ctrlKey ? 0 : index - (index % width);
                break;
              case 'End':
                next = event.ctrlKey
                  ? cells.length - 1
                  : index - (index % width) + width - 1;
                break;
              case ' ':
                dispatch?.({
                  type: 'select',
                  rowIds: row.selected
                    ? selected.filter((id) => id !== row.id)
                    : [...selected, row.id],
                });
                event.preventDefault();
                return;
              default:
                return;
            }
            event.preventDefault();
            const destination = cells[next];
            if (destination) {
              cell.tabIndex = -1;
              destination.tabIndex = 0;
              destination.focus();
            }
          });
          if (
            frame.focusedCell?.rowId === row.id &&
            frame.focusedCell.columnId === column.id
          )
            active = cells.length;
          cells.push(cell);
          line.append(cell);
        }
        body.append(line);
      }
      root.append(body);
      const chosen = cells[active];
      if (chosen) chosen.tabIndex = 0;
      host.replaceChildren(root);
      host.scrollTop = frame.scroll.top;
      host.scrollLeft = frame.scroll.left;
      if (focused) chosen?.focus();
    },
    measure() {
      host.getBoundingClientRect();
    },
    detach() {
      host.replaceChildren();
    },
  };
}

export default {
  featureId: 'GRID-A01-F11',
  title: 'Multiple renderer adapters',
  description:
    'Render the same state as the demo grid, a compact DOM grid and plain text.',
  expectedBehavior:
    'Both panes receive the same frames. Switching a renderer keeps the current sort, selected rows and scroll position.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'attachRenderer',
      description: 'Connects an adapter and delivers the initial frame.',
    },
    {
      kind: 'Method',
      name: 'detachRenderer',
      description: 'Aborts that renderer’s connection and frees its resources.',
    },
    {
      kind: 'Type',
      name: 'RenderFrame',
      description:
        'Serializes visible rows, columns, focus and scroll as detached values.',
    },
    {
      kind: 'Type',
      name: 'Intent',
      description:
        'Requests a state change without exposing mutable core state.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  async render(target) {
    const doc = target.ownerDocument;
    const grid = createPeopleGrid(20, { columns: peopleColumns.slice(0, 4) });
    const demo = mountGridDemo(target, { grid, height: 280 });
    const tablePane = doc.createElement('div');
    tablePane.style.maxBlockSize = '12rem';
    tablePane.style.overflow = 'auto';
    tablePane.style.border =
      '1px solid color-mix(in srgb, currentColor 25%, transparent)';
    tablePane.style.borderRadius = '6px';
    demo.box('DOM renderer').append(tablePane);
    const debugPane = doc.createElement('pre');
    debugPane.setAttribute('aria-label', 'Text renderer');
    debugPane.tabIndex = 0;
    demo.box('Text renderer output').append(debugPane);
    const debug: RendererAdapter = {
      role: 'grid',
      render(frame) {
        debugPane.textContent = frame.rows
          .map((row) => row.cells.join(' | '))
          .join('\n');
      },
      detach() {
        debugPane.textContent = '';
      },
    };
    const status = demo.output('Renderer status', '', 'Renderers');
    const showError = (error: unknown) => {
      status.value = error instanceof Error ? error.message : 'Renderer failed';
    };
    let list = false;
    let table = tableAdapter(tablePane, list);
    const setRenderer = (adapter: RendererAdapter, enabled: boolean) => {
      if (enabled) return grid.attachRenderer(adapter);
      grid.detachRenderer(adapter);
      return Promise.resolve();
    };
    const domToggle = demo.toggle('Show DOM renderer', true, (enabled) => {
      void setRenderer(table, enabled).catch(showError);
    });
    demo.toggle('Show text renderer', true, (enabled) => {
      void setRenderer(debug, enabled).catch(showError);
    });
    demo.input('Filter names', { type: 'search' }, (text) => {
      const query = text.toLowerCase();
      grid.setPipeline(
        query
          ? { filter: (row) => row.name.toLowerCase().includes(query) }
          : {},
      );
    });
    demo.button('Sort by id', () =>
      grid.setSort([{ columnId: 'id', direction: 'desc' }]),
    );
    demo.button('Swap DOM renderer', () => {
      const shown = domToggle.checked;
      if (shown) grid.detachRenderer(table);
      list = !list;
      table = tableAdapter(tablePane, list);
      if (shown) void grid.attachRenderer(table).catch(showError);
    });
    await grid.attachRenderer(table);
    await grid.attachRenderer(debug);
  },
} satisfies Example;
