import type {
  Intent,
  RenderFrame,
  RendererAdapter,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action, productGrid } from '../../lib/grid-demo.js';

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
  description: 'Render the same state as a compact grid and plain text.',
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
    const grid = productGrid(20);
    const tablePane = doc.createElement('div');
    tablePane.style.maxBlockSize = '12rem';
    tablePane.style.overflow = 'auto';
    const debugPane = doc.createElement('pre');
    debugPane.setAttribute('aria-label', 'Text renderer');
    debugPane.tabIndex = 0;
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
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Renderer status');
    const checkbox = (
      name: string,
      change: (enabled: boolean) => Promise<void>,
    ) => {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = true;
      const label = doc.createElement('label');
      label.append(input, ' ' + name);
      input.addEventListener('change', () => {
        void change(input.checked).catch(showError);
      });
      return { input, label };
    };
    const showError = (error: unknown) => {
      status.value = error instanceof Error ? error.message : 'Renderer failed';
    };
    let list = false;
    let table = tableAdapter(tablePane, list);
    const dom = checkbox('Show DOM renderer', async (enabled) => {
      if (enabled) await grid.attachRenderer(table);
      else grid.detachRenderer(table);
    });
    const text = checkbox('Show text renderer', async (enabled) => {
      if (enabled) await grid.attachRenderer(debug);
      else grid.detachRenderer(debug);
    });
    const filter = doc.createElement('input');
    const filterLabel = doc.createElement('label');
    filterLabel.append('Filter names ', filter);
    filter.addEventListener('input', () => {
      const query = filter.value.toLowerCase();
      grid.setPipeline(
        query
          ? { filter: (row) => row.name.toLowerCase().includes(query) }
          : {},
      );
    });
    target.append(
      dom.label,
      text.label,
      filterLabel,
      action(doc, 'Sort by price', () =>
        grid.setSort([{ columnId: 'price', direction: 'desc' }]),
      ),
      action(doc, 'Swap DOM renderer', () => {
        if (dom.input.checked) grid.detachRenderer(table);
        list = !list;
        table = tableAdapter(tablePane, list);
        if (dom.input.checked) void grid.attachRenderer(table).catch(showError);
      }),
      tablePane,
      debugPane,
      status,
    );
    await grid.attachRenderer(table);
    await grid.attachRenderer(debug);
  },
} satisfies Example;
