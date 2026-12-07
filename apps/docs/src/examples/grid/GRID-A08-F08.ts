import {
  columnAutoScrollDelta,
  createColumnModel,
  createGrid,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
    const reduced = () =>
      win.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const model = createColumnModel({
      columns: names.map((name) => ({ id: name.toLowerCase() })),
      defaultColumnDef: { width: WIDTH },
      onColumnMoved: (e) => {
        log.add(
          `columnMoved ${e.columnId} ${e.fromIndex}->${e.toIndex} source=${e.source}`,
        );
        status.value = `${e.columnId} column moved to position ${e.toIndex + 1}`;
      },
    });
    const labels = new Map(
      names.map((name) => [name.toLowerCase(), name] as const),
    );
    type Row = { n: number };
    const build = () =>
      createGrid<Row>({
        batching: 'sync',
        rows: Array.from({ length: 500 }, (_, n) => ({ n })),
        columns: model.getColumnOrder().map((id) => ({
          id,
          header: labels.get(id) ?? id,
          width: WIDTH,
          valueGetter: (row: Row) => `${labels.get(id)} ${row.n + 1}`,
        })),
        getRowId: (row) => String(row.n),
      });
    const demo = mountGridDemo(target, {
      grid: build(),
      label: 'Tickets',
      selection: 'none',
      editable: [],
      renderCell: (cell, _row, columnId, value) => {
        cell.parentElement?.setAttribute('data-column', columnId);
        cell.textContent = String(value);
      },
      decorateHeader: (cell, id) => {
        cell.dataset.column = id;
        cell.querySelector('.wgd-resize')?.remove();
        cell.style.cursor =
          model.isColumnMovable(id) && !model.isColumnMoveSuppressed()
            ? 'grab'
            : '';
      },
    });
    const log = demo.log('Event log', 'Event log');
    const status = demo.output('Move status', '', 'Move status');
    const indicator = doc.createElement('div');
    indicator.setAttribute('aria-hidden', 'true');
    indicator.style.cssText =
      'position:absolute;top:0;bottom:0;width:3px;background:var(--wgd-accent, #4a90e2);display:none;z-index:5;pointer-events:none';
    demo.view.gridElement.append(indicator);
    const cellStyle = `box-sizing:border-box;width:${WIDTH}px;padding:4px 8px;overflow:hidden;white-space:nowrap`;
    const render = (previous?: Map<string, number>) => {
      demo.grid.dispose();
      demo.setGrid(build());
      if (previous && model.isColumnMoveAnimated() && !reduced()) {
        const order = model.getColumnOrder();
        for (const cell of demo.view.gridElement.querySelectorAll<HTMLElement>(
          '[role=columnheader][data-column]',
        )) {
          const was = previous.get(cell.dataset.column!);
          const now = order.indexOf(cell.dataset.column!) * WIDTH;
          if (was === undefined || was === now) continue;
          cell.animate?.(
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
      const rect = demo.view.gridElement.getBoundingClientRect();
      return Math.round((clientX - rect.left) / WIDTH);
    };

    demo.view.gridElement.addEventListener('pointerdown', (event) => {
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
        const rect = demo.view.gridElement.getBoundingClientRect();
        const delta = columnAutoScrollDelta(lastX, rect.left, rect.right);
        if (delta) {
          demo.view.gridElement.scrollLeft += delta;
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

    demo.toggle('Animate moves', true, (on) => model.setAnimateColumnMove(on));
    demo.toggle('Suppress column move', false, (on) => {
      model.setSuppressColumnMove(on);
      render();
    });
    demo.toggle("'ID' movable", true, (on) => {
      model.setColumnMovable('id', on);
      render();
    });
    demo.button("Move 'Name' to index 0", () => {
      if (!model.isColumnMovable('name') || model.isColumnMoveSuppressed())
        return;
      const before = positions();
      model.moveColumn('name', 0);
      render(before);
    });
  },
} satisfies Example;
