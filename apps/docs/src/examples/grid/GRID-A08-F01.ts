import { createColumnModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
    const doc = target.ownerDocument;
    const checkbox = (label: string, checked: boolean) => {
      const input = doc.createElement('input');
      input.type = 'checkbox';
      input.checked = checked;
      const wrap = doc.createElement('label');
      wrap.append(input, ' ' + label);
      wrap.style.marginRight = '1rem';
      return { input, wrap };
    };
    const all = checkbox('Resizable on all columns', true);
    const nameOnly = checkbox("Resizable on 'Name' only", false);
    const logToggle = checkbox('Event log', true);

    const model = createColumnModel({
      columns: names.map((name) => ({ id: name.toLowerCase() })),
      defaultColumnDef: { width: 120, resizable: true },
      onColumnResizeStart: (e) => note(`columnResizeStart ${e.columnId}`),
      onColumnResized: (e) => {
        note(
          `columnResized ${e.columnId} ${e.oldWidth}->${e.newWidth} source=${e.source} finished=${e.finished}`,
        );
        status.textContent = `${e.columnId} column resized to ${e.newWidth} pixels`;
      },
    });

    const logPanel = doc.createElement('ul');
    logPanel.setAttribute('role', 'log');
    logPanel.setAttribute('aria-label', 'Event log');
    logPanel.style.cssText = 'max-height:8rem;overflow:auto;margin:0.5rem 0';
    const note = (text: string) => {
      const item = doc.createElement('li');
      item.textContent = text;
      logPanel.append(item);
    };
    const status = doc.createElement('div');
    status.setAttribute('role', 'status');
    status.style.cssText =
      'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)';

    const scroller = doc.createElement('div');
    scroller.style.cssText = 'overflow:auto;border:1px solid #8886';
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Customers');
    grid.setAttribute('aria-colcount', String(names.length));
    grid.style.cssText = 'width:max-content;user-select:none';
    scroller.append(grid);

    const rowEls: HTMLElement[] = [];
    const headerCells = new Map<string, HTMLElement>();
    const columnIds = model.getColumnIds();
    const headerRow = doc.createElement('div');
    headerRow.setAttribute('role', 'row');
    headerRow.style.cssText = 'display:flex;font-weight:600';
    const handles = new Map<string, HTMLElement>();
    columnIds.forEach((id, index) => {
      const cell = doc.createElement('div');
      cell.setAttribute('role', 'columnheader');
      cell.setAttribute('aria-colindex', String(index + 1));
      cell.style.cssText =
        'position:relative;box-sizing:border-box;padding:4px 8px;border-right:1px solid #8886;white-space:nowrap;flex:none';
      const label = doc.createElement('span');
      label.style.cssText =
        'display:block;overflow:hidden;text-overflow:ellipsis';
      label.textContent = names[index]!;
      cell.append(label);
      const handle = doc.createElement('div');
      handle.setAttribute('aria-hidden', 'true');
      handle.dataset.resizeHandle = id;
      handle.style.cssText =
        'position:absolute;top:0;bottom:0;right:-4px;width:8px;cursor:col-resize;touch-action:none;z-index:1';
      handle.addEventListener('pointerenter', () => {
        handle.style.background = '#4a90e266';
      });
      handle.addEventListener('pointerleave', () => {
        if (!handle.hasPointerCapture?.(1)) handle.style.background = '';
      });
      handle.addEventListener('pointerdown', (event) => {
        const session = model.startResize(id);
        if (!session) return;
        event.preventDefault();
        const x0 = event.clientX;
        const touch = event.pointerType === 'touch';
        handle.style.width = touch ? '24px' : '8px';
        handle.setPointerCapture?.(event.pointerId);
        const move = (e: PointerEvent) => {
          session.update(e.clientX - x0);
          applyWidths();
        };
        const stop = () => {
          handle.removeEventListener('pointermove', move);
          handle.removeEventListener('pointerup', stop);
          handle.removeEventListener('pointercancel', stop);
          handle.removeEventListener('lostpointercapture', stop);
          handle.style.background = '';
          session.end();
        };
        handle.addEventListener('pointermove', move);
        handle.addEventListener('pointerup', stop);
        handle.addEventListener('pointercancel', stop);
        handle.addEventListener('lostpointercapture', stop);
      });
      cell.append(handle);
      headerCells.set(id, cell);
      handles.set(id, handle);
      headerRow.append(cell);
    });
    grid.append(headerRow);
    for (let r = 0; r < 4; r++) {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.style.display = 'flex';
      columnIds.forEach((id, c) => {
        const cell = doc.createElement('div');
        cell.setAttribute('role', 'gridcell');
        cell.dataset.column = id;
        cell.style.cssText =
          'box-sizing:border-box;padding:4px 8px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;flex:none';
        cell.textContent = `${names[c]} value for a long customer record ${r + 1}`;
        row.append(cell);
      });
      rowEls.push(row);
      grid.append(row);
    }

    function applyWidths() {
      for (const id of columnIds) {
        const px = `${model.getColumnWidth(id)}px`;
        headerCells.get(id)!.style.width = px;
        for (const row of rowEls)
          (
            row.querySelector(`[data-column="${id}"]`) as HTMLElement
          ).style.width = px;
      }
    }
    function applyResizable() {
      for (const id of columnIds) {
        const on =
          id === 'name'
            ? all.input.checked || nameOnly.input.checked
            : all.input.checked;
        model.setColumnResizable(id, on);
        handles.get(id)!.style.display = on ? '' : 'none';
      }
    }
    all.input.addEventListener('change', applyResizable);
    nameOnly.input.addEventListener('change', () => {
      all.input.checked = false;
      for (const id of columnIds) model.setColumnResizable(id, id === 'name');
      applyResizable();
    });
    logToggle.input.addEventListener('change', () => {
      logPanel.hidden = !logToggle.input.checked;
    });

    target.append(
      all.wrap,
      nameOnly.wrap,
      logToggle.wrap,
      scroller,
      logPanel,
      status,
    );
    applyResizable();
    applyWidths();
  },
} satisfies Example;
