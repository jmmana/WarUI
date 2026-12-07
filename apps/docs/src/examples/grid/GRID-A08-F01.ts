import { createColumnModel, createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const model = createColumnModel({
  columns,
  defaultColumnDef: { width: 120, resizable: true },
  onColumnResized: (e) => log(e.columnId, e.oldWidth, e.newWidth, e.source),
});
handle.addEventListener('pointerdown', (event) => {
  const session = model.startResize(columnId); // null when not resizable
  const x0 = event.clientX;
  const move = (e) => session?.update(e.clientX - x0);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', () => session?.end(), { once: true });
});`;

const names = [
  'Name',
  'Email',
  'City',
  'Country',
  'Plan',
  'Status',
  'Owner',
  'Notes',
];

export default {
  featureId: 'GRID-A08-F01',
  title: 'Drag to resize a column',
  description:
    'Drag the resize handle on the right edge of a header cell to widen or narrow a column. Header and body cells share one width.',
  expectedBehavior:
    'Hovering a header edge shows a col-resize cursor and a highlighted handle. Dragging updates the width live and body cells follow. Releasing fires columnResized with finished=true. A column that is not resizable shows no handle and ignores dragging.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnDef.resizable',
      description: 'Allow the column to be resized by dragging its edge.',
    },
    {
      kind: 'Option',
      name: 'columnDef.width',
      description: 'Initial width in pixels. Defaults to 120.',
    },
    {
      kind: 'Option',
      name: 'gridOptions.defaultColumnDef',
      description: 'Defaults merged into every column.',
    },
    {
      kind: 'Method',
      name: 'startResize',
      description: 'Starts a drag session, or returns null when not resizable.',
    },
    {
      kind: 'Event',
      name: 'columnResizeStart',
      description: 'Fires when a drag begins.',
    },
    {
      kind: 'Event',
      name: 'columnResizing',
      description: 'Fires on every width change during the drag.',
    },
    {
      kind: 'Event',
      name: 'columnResized',
      description:
        'Fires on release with columnId, oldWidth, newWidth, source and finished.',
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
    const model = createColumnModel({
      columns: names.map((name) => ({ id: name.toLowerCase() })),
      defaultColumnDef: { width: 120, resizable: true },
      onColumnResizeStart: (e) => log.add(`columnResizeStart ${e.columnId}`),
      onColumnResized: (e) => {
        log.add(
          `columnResized ${e.columnId} ${e.oldWidth}->${e.newWidth} source=${e.source} finished=${e.finished}`,
        );
        status.value = `${e.columnId} column resized to ${e.newWidth} pixels`;
      },
    });
    const columnIds = model.getColumnIds();
    type Row = { n: number };
    const grid = createGrid<Row>({
      batching: 'sync',
      rows: Array.from({ length: 500 }, (_, n) => ({ n })),
      columns: columnIds.map((id, c) => ({
        id,
        header: names[c] ?? id,
        width: model.getColumnWidth(id),
        valueGetter: (row: Row) =>
          `${names[c]} value for a long customer record ${row.n + 1}`,
      })),
      getRowId: (row) => String(row.n),
    });
    const resizable = (id: string) => model.isColumnResizable(id);
    const demo = mountGridDemo(target, {
      grid,
      label: 'Customers',
      selection: 'none',
      editable: [],
      renderCell: (cell, _row, columnId, value) => {
        cell.parentElement?.setAttribute('data-column', columnId);
        cell.textContent = String(value);
      },
      decorateHeader: (cell, id) => {
        cell.querySelector('.wgd-resize')?.remove();
        const handle = cell.ownerDocument.createElement('div');
        handle.setAttribute('aria-hidden', 'true');
        handle.dataset.resizeHandle = id;
        handle.style.cssText =
          'position:absolute;top:0;bottom:0;right:0;width:8px;cursor:col-resize;touch-action:none;z-index:3';
        handle.hidden = !resizable(id);
        handle.addEventListener('pointerenter', () => {
          handle.style.background =
            'color-mix(in srgb, currentColor 25%, transparent)';
        });
        handle.addEventListener('pointerleave', () => {
          handle.style.background = '';
        });
        handle.addEventListener('pointerdown', (event) => {
          const session = model.startResize(id);
          if (!session) return;
          event.preventDefault();
          const x0 = event.clientX;
          const doc = handle.ownerDocument;
          const move = (e: PointerEvent) => {
            session.update(e.clientX - x0);
            grid.setColumnWidth(id, model.getColumnWidth(id));
          };
          const stop = () => {
            doc.removeEventListener('pointermove', move);
            doc.removeEventListener('pointerup', stop);
            doc.removeEventListener('pointercancel', stop);
            session.end();
          };
          doc.addEventListener('pointermove', move);
          doc.addEventListener('pointerup', stop);
          doc.addEventListener('pointercancel', stop);
        });
        cell.append(handle);
      },
    });
    const status = demo.output('Resize status', '', 'Resize status');
    const log = demo.log('Event log', 'Event log');
    let allOn = true;
    let nameOn = false;
    let all: HTMLInputElement | undefined;
    const applyResizable = () => {
      for (const id of columnIds)
        model.setColumnResizable(id, id === 'name' ? allOn || nameOn : allOn);
      demo.refresh();
    };
    all = demo.toggle('Resizable on all columns', true, (on) => {
      allOn = on;
      applyResizable();
    });
    demo.toggle("Resizable on 'Name' only", false, (on) => {
      nameOn = on;
      if (on) {
        allOn = false;
        if (all) all.checked = false;
        for (const id of columnIds) model.setColumnResizable(id, id === 'name');
      }
      applyResizable();
    });
    demo.toggle('Event log', true, (on) => {
      log.element.hidden = !on;
    });
    applyResizable();
  },
} satisfies Example;
