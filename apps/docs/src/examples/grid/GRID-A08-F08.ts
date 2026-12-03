import {
  columnAutoScrollDelta,
  createColumnModel,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const model = createColumnModel({
  columns, // { id, movable? }
  onColumnMoved: (e) => log(e.columnId, e.fromIndex, e.toIndex, e.source),
});
header.addEventListener('pointerdown', (event) => {
  const session = model.startMove(columnId); // null when not movable
  // on pointermove: session.setDropSlot(slotUnderPointer)
  // on pointerup: session.end()   on Escape: session.cancel()
});
model.moveColumn('name', 0); // API move`;

const names = [
  'ID',
  'Name',
  'Priority',
  'Status',
  'Owner',
  'Queue',
  'Created',
  'Updated',
  'Channel',
  'Score',
];
const WIDTH = 120;

export default {
  featureId: 'GRID-A08-F08',
  title: 'Drag to reorder columns',
  description:
    'Drag a header cell to move its column. A drop indicator shows where it will land, and Escape cancels the drag.',
  expectedBehavior:
    'Dragging a header shows a ghost and a vertical drop indicator between headers. Dragging near the viewport edges auto-scrolls the grid. On drop the column moves, animating into place when animations are on. Escape cancels without a change.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.movable',
      description: 'Allow the column to be moved. Defaults to true.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.suppressColumnMove',
      description: 'Disable every column move, drag and API.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.animateColumnMove',
      description: 'Animate cells into place. Respects reduced motion.',
    },
    {
      kind: 'Event',
      name: 'columnMoved',
      description: 'Fires with columnId, fromIndex, toIndex and source.',
    },
    {
      kind: 'Method',
      name: 'api.moveColumn',
      description: 'Moves a column to a final index.',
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
    const doc = target.ownerDocument;
    const win = doc.defaultView!;
    const checkbox = (label: string, checked: boolean) => {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      const wrap = doc.createElement('label');
      wrap.append(input, ' ' + label);
      wrap.style.marginRight = '1rem';
      return { input, wrap };
    };
    const animate = checkbox('Animate moves', true);
    const suppress = checkbox('Suppress column move', false);
    const idLocked = checkbox("'ID' movable", true);
    const toFirst = doc.createElement('button');
    toFirst.type = 'button';
    toFirst.textContent = "Move 'Name' to index 0";

    const logPanel = doc.createElement('ul');
    logPanel.setAttribute('role', 'log');
    logPanel.setAttribute('aria-label', 'Event log');
    logPanel.style.cssText = 'max-height:8rem;overflow:auto;margin:0.5rem 0';
    const status = doc.createElement('div');
    status.setAttribute('role', 'status');
    status.style.cssText =
      'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';
    const reduced = () =>
      win.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const model = createColumnModel({
      columns: names.map((name) => ({ id: name.toLowerCase() })),
      defaultColumnDef: { width: WIDTH },
      onColumnMoved: (e) => {
        const item = doc.createElement('li');
        item.textContent = `columnMoved ${e.columnId} ${e.fromIndex}->${e.toIndex} source=${e.source}`;
        logPanel.append(item);
        status.textContent = `${e.columnId} column moved to position ${e.toIndex + 1}`;
      },
    });
    const labels = new Map(
      names.map((name) => [name.toLowerCase(), name] as const),
    );

    const scroller = doc.createElement('div');
    scroller.style.cssText =
      'overflow-x:auto;border:1px solid #8886;max-width:100%;position:relative';
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Tickets');
    grid.setAttribute('aria-colcount', String(names.length));
    grid.style.cssText = `position:relative;width:${names.length * WIDTH}px;user-select:none`;
    scroller.append(grid);
    const indicator = doc.createElement('div');
    indicator.setAttribute('aria-hidden', 'true');
    indicator.style.cssText =
      'position:absolute;top:0;bottom:0;width:3px;background:#4a90e2;display:none;z-index:3;pointer-events:none';
    grid.append(indicator);

    const cellStyle = `box-sizing:border-box;width:${WIDTH}px;flex:none;padding:4px 8px;overflow:hidden;white-space:nowrap`;
    const render = (previous?: Map<string, number>) => {
      const order = model.getColumnOrder();
      const rows: HTMLElement[] = [];
      const header = doc.createElement('div');
      header.setAttribute('role', 'row');
      header.style.cssText = 'display:flex;font-weight:600';
      order.forEach((id, index) => {
        const cell = doc.createElement('div');
        cell.setAttribute('role', 'columnheader');
        cell.setAttribute('aria-colindex', String(index + 1));
        cell.dataset.column = id;
        cell.style.cssText =
          cellStyle +
          (model.isColumnMovable(id) && !model.isColumnMoveSuppressed()
            ? ';cursor:grab'
            : '');
        cell.textContent = labels.get(id)!;
        header.append(cell);
      });
      rows.push(header);
      for (let r = 0; r < 4; r++) {
        const row = doc.createElement('div');
        row.setAttribute('role', 'row');
        row.style.display = 'flex';
        order.forEach((id) => {
          const cell = doc.createElement('div');
          cell.setAttribute('role', 'gridcell');
          cell.dataset.column = id;
          cell.style.cssText = cellStyle;
          cell.textContent = `${labels.get(id)!} ${r + 1}`;
          row.append(cell);
        });
        rows.push(row);
      }
      grid.replaceChildren(indicator, ...rows);
      if (previous && model.isColumnMoveAnimated() && !reduced()) {
        for (const cell of grid.querySelectorAll<HTMLElement>(
          '[data-column]',
        )) {
          const was = previous.get(cell.dataset.column!);
          const now = order.indexOf(cell.dataset.column!) * WIDTH;
          if (was === undefined || was === now) continue;
          cell.animate(
            [
              { transform: `translateX(${was - now}px)` },
              { transform: 'translateX(0)' },
            ],
            { duration: 200, easing: 'ease-out' },
          );
        }
      }
    };
    const positions = () =>
      new Map(
        model.getColumnOrder().map((id, index) => [id, index * WIDTH] as const),
      );
    const slotAt = (clientX: number) => {
      const rect = grid.getBoundingClientRect();
      return Math.round((clientX - rect.left) / WIDTH);
    };

    grid.addEventListener('pointerdown', (event) => {
      const header = (event.target as HTMLElement).closest<HTMLElement>(
        '[role="columnheader"]',
      );
      if (!header || event.button !== 0) return;
      const session = model.startMove(header.dataset.column!);
      if (!session) return;
      const x0 = event.clientX;
      let dragging = false;
      let ghost: HTMLElement | null = null;
      let lastX = event.clientX;
      let timer = 0;
      const tick = () => {
        const rect = scroller.getBoundingClientRect();
        const delta = columnAutoScrollDelta(lastX, rect.left, rect.right);
        if (delta) {
          scroller.scrollLeft += delta;
          indicate();
        }
      };
      const indicate = () => {
        const slot = session.setDropSlot(slotAt(lastX));
        indicator.style.display = 'block';
        indicator.style.left = `${slot * WIDTH - 1}px`;
        indicator.dataset.slot = String(slot);
      };
      const finish = (commit: boolean) => {
        win.removeEventListener('pointermove', move);
        win.removeEventListener('pointerup', up);
        win.removeEventListener('keydown', key);
        win.clearInterval(timer);
        ghost?.remove();
        indicator.style.display = 'none';
        if (!dragging) {
          session.cancel();
          return;
        }
        const before = positions();
        if (commit) session.end();
        else session.cancel();
        render(before);
      };
      const move = (e: PointerEvent) => {
        lastX = e.clientX;
        if (!dragging && Math.abs(e.clientX - x0) < 4) return;
        if (!dragging) {
          dragging = true;
          ghost = header.cloneNode(true) as HTMLElement;
          ghost.setAttribute('aria-hidden', 'true');
          ghost.style.cssText = `${cellStyle};position:fixed;opacity:0.7;background:#8884;pointer-events:none;z-index:9`;
          doc.body.append(ghost);
          timer = win.setInterval(tick, 30);
        }
        ghost!.style.left = `${e.clientX - WIDTH / 2}px`;
        ghost!.style.top = `${header.getBoundingClientRect().top}px`;
        indicate();
      };
      const up = () => finish(true);
      const key = (e: KeyboardEvent) => {
        if (e.key === 'Escape') finish(false);
      };
      win.addEventListener('pointermove', move);
      win.addEventListener('pointerup', up);
      win.addEventListener('keydown', key);
    });

    animate.input.addEventListener('change', () =>
      model.setAnimateColumnMove(animate.input.checked),
    );
    suppress.input.addEventListener('change', () => {
      model.setSuppressColumnMove(suppress.input.checked);
      render();
    });
    idLocked.input.addEventListener('change', () => {
      model.setColumnMovable('id', idLocked.input.checked);
      render();
    });
    toFirst.addEventListener('click', () => {
      if (!model.isColumnMovable('name') || model.isColumnMoveSuppressed())
        return;
      const before = positions();
      model.moveColumn('name', 0);
      render(before);
    });

    target.append(
      animate.wrap,
      suppress.wrap,
      idLocked.wrap,
      toFirst,
      scroller,
      logPanel,
      status,
    );
    render();
  },
} satisfies Example;
