import { createColumnModel } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const model = createColumnModel({
  columns: [
    { id: 'symbol', pinned: 'left' },
    ...metrics,
    { id: 'actions', pinned: 'right' },
  ],
  onColumnPinned: (e) => log(e.columnId, e.side, e.source),
});
model.setColumnPinned('metric-3', 'left');
const { left, center, right } = model.getColumnRegions();
model.getAriaColIndex('actions'); // position in left, centre, right order`;

const WIDTH = 110;
const METRICS = 38;
const ids = [
  'symbol',
  ...Array.from({ length: METRICS }, (_, i) => `metric-${i + 1}`),
  'actions',
];
const label = (id: string) =>
  id === 'symbol'
    ? 'Symbol'
    : id === 'actions'
      ? 'Actions'
      : `Metric ${id.slice(7)}`;

export default {
  featureId: 'GRID-A08-F10',
  title: 'Left and right column pinning',
  description:
    'Pin columns to the left or right edge so they stay visible while the centre columns scroll horizontally.',
  expectedBehavior:
    'Pinned regions stay fixed while the centre scrolls. Vertical scrolling stays synchronized across all regions because rows are shared. A shadow divider appears when centre content is scrolled under a pinned region.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columnDef.pinned ('left' | 'right' | null)",
      description: 'Initial pin side of a column.',
    },
    {
      kind: 'Method',
      name: 'api.setColumnPinned',
      description: 'Pins or unpins a column.',
    },
    {
      kind: 'Event',
      name: 'columnPinned',
      description: 'Fires with columnId, side, previousSide and source.',
    },
    {
      kind: 'Method',
      name: 'getColumnRegions',
      description: 'Lists column ids per region in display order.',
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
    const select = (name: string, options: [string, string][]) => {
      const el = doc.createElement('select');
      for (const [value, text] of options) el.add(new Option(text, value));
      const wrap = doc.createElement('label');
      wrap.append(name + ' ', el);
      wrap.style.marginRight = '1rem';
      return { el, wrap };
    };
    const columnSelect = select(
      'Column',
      ids.map((id) => [id, label(id)]),
    );
    const sideSelect = select('Pin side', [
      ['left', 'Left'],
      ['none', 'None'],
      ['right', 'Right'],
    ]);
    const shadowToggle = doc.createElement('input');
    shadowToggle.type = 'checkbox';
    shadowToggle.checked = true;
    const shadowLabel = doc.createElement('label');
    shadowLabel.append(shadowToggle, ' Shadow dividers');
    shadowLabel.style.marginRight = '1rem';
    const rowsInput = doc.createElement('input');
    rowsInput.type = 'range';
    rowsInput.min = '5';
    rowsInput.max = '60';
    rowsInput.value = '15';
    const rowsLabel = doc.createElement('label');
    rowsLabel.append('Rows ', rowsInput);

    const logPanel = doc.createElement('ul');
    logPanel.setAttribute('role', 'log');
    logPanel.setAttribute('aria-label', 'Event log');
    logPanel.style.cssText = 'max-height:6rem;overflow:auto;margin:0.5rem 0';

    const model = createColumnModel({
      columns: ids.map((id) => ({
        id,
        pinned: id === 'symbol' ? 'left' : id === 'actions' ? 'right' : null,
      })),
      defaultColumnDef: { width: WIDTH },
      onColumnPinned: (e) => {
        const item = doc.createElement('li');
        item.textContent = `columnPinned ${e.columnId} side=${e.side ?? 'none'} source=${e.source}`;
        logPanel.append(item);
      },
    });

    const scroller = doc.createElement('div');
    scroller.style.cssText =
      'height:340px;overflow:auto;border:1px solid #8886;position:relative';
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Positions');
    grid.setAttribute('aria-colcount', String(ids.length));
    grid.style.cssText = `width:${ids.length * WIDTH}px`;
    scroller.append(grid);

    const render = () => {
      const { left, right } = model.getColumnRegions();
      const display = model.getDisplayOrder();
      const rowCount = Number(rowsInput.value);
      grid.setAttribute('aria-rowcount', String(rowCount + 1));
      const cellStyle = (id: string, header: boolean) => {
        const side = model.getColumnPinned(id);
        let css = `box-sizing:border-box;width:${WIDTH}px;flex:none;padding:4px 8px;overflow:hidden;white-space:nowrap;background:Canvas;`;
        if (side === 'left') {
          css += `position:sticky;left:${left.indexOf(id) * WIDTH}px;z-index:2;`;
          if (id === left.at(-1)) css += 'border-right:1px solid #8886;';
        } else if (side === 'right') {
          css += `position:sticky;right:${(right.length - 1 - right.indexOf(id)) * WIDTH}px;z-index:2;`;
          if (id === right[0]) css += 'border-left:1px solid #8886;';
        }
        if (header) css += 'font-weight:600;position:sticky;top:0;z-index:3;';
        return css;
      };
      const rows: HTMLElement[] = [];
      for (let r = -1; r < rowCount; r++) {
        const row = doc.createElement('div');
        row.setAttribute('role', 'row');
        row.setAttribute('aria-rowindex', String(r + 2));
        row.style.display = 'flex';
        row.addEventListener('pointerenter', () => {
          row.style.opacity = '0.85';
        });
        row.addEventListener('pointerleave', () => {
          row.style.opacity = '';
        });
        for (const id of display) {
          const cell = doc.createElement('div');
          cell.setAttribute('role', r < 0 ? 'columnheader' : 'gridcell');
          cell.setAttribute('aria-colindex', String(model.getAriaColIndex(id)));
          cell.dataset.column = id;
          const pin = model.getColumnPinned(id);
          if (pin) cell.dataset.pinned = pin;
          cell.style.cssText = cellStyle(id, r < 0);
          if (r >= 0 && r > -1) cell.style.position = pin ? 'sticky' : 'static';
          cell.textContent =
            r < 0
              ? label(id)
              : id === 'symbol'
                ? `SYM${r + 1}`
                : id === 'actions'
                  ? 'Trade'
                  : `${(r + 1) * Number(id.slice(7))}`;
          row.append(cell);
        }
        rows.push(row);
      }
      grid.replaceChildren(...rows);
      shadows();
    };
    const shadows = () => {
      const on = shadowToggle.checked;
      const max = scroller.scrollWidth - scroller.clientWidth;
      const leftShadow = on && scroller.scrollLeft > 0;
      const rightShadow = on && scroller.scrollLeft < max - 1;
      const { left, right } = model.getColumnRegions();
      for (const cell of grid.querySelectorAll<HTMLElement>('[data-pinned]')) {
        const id = cell.dataset.column!;
        const edgeLeft = cell.dataset.pinned === 'left' && id === left.at(-1);
        const edgeRight = cell.dataset.pinned === 'right' && id === right[0];
        cell.style.boxShadow =
          (edgeLeft && leftShadow) || (edgeRight && rightShadow)
            ? `${edgeLeft ? '' : '-'}4px 0 6px -2px #0004`
            : '';
      }
    };
    const syncSelect = () => {
      sideSelect.el.value =
        model.getColumnPinned(columnSelect.el.value) ?? 'none';
    };
    columnSelect.el.addEventListener('change', syncSelect);
    sideSelect.el.addEventListener('change', () => {
      const side = sideSelect.el.value;
      model.setColumnPinned(
        columnSelect.el.value,
        side === 'none' ? null : (side as 'left' | 'right'),
      );
      render();
    });
    shadowToggle.addEventListener('change', shadows);
    rowsInput.addEventListener('input', render);
    scroller.addEventListener('scroll', shadows);

    target.append(
      columnSelect.wrap,
      sideSelect.wrap,
      shadowLabel,
      rowsLabel,
      scroller,
      logPanel,
    );
    syncSelect();
    render();
  },
} satisfies Example;
