import { ariaRowCount, createRowVirtualizer } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const virtualizer = createRowVirtualizer({
  rowCount: 100_000,
  rowHeight: 32,
  viewportHeight: scroller.clientHeight,
  onRenderedRangeChange: render,
});
spacer.style.height = virtualizer.getTotalHeight() + 'px';
scroller.addEventListener('scroll', () => virtualizer.setScrollTop(scroller.scrollTop));
const { start, end } = virtualizer.getRenderedRowRange();`;

const VIEWPORT = 320;
const COLUMNS = 8;
const UNVIRTUALIZED_CAP = 5000;

export default {
  featureId: 'GRID-A06-F01',
  title: 'Row virtualization with fixed row height',
  description:
    'Render only the rows that intersect the viewport, plus a small buffer, with a spacer that sizes the scrollbar to the full row count.',
  expectedBehavior:
    'The rendered row count stays near the viewport rows plus overscan whatever the row count. The scrollbar reflects the full dataset. Turning virtualization off renders every row, capped at 5,000 with a warning.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'rowVirtualization',
      description: 'Render only visible rows. Defaults to true.',
    },
    {
      kind: 'Option',
      name: 'rowHeight',
      description: 'Fixed row height in pixels. Defaults to 32.',
    },
    {
      kind: 'Option',
      name: 'rowCount',
      description: 'Total number of rows.',
    },
    {
      kind: 'Method',
      name: 'getRenderedRowRange',
      description: 'Returns the half-open range of rendered row indices.',
    },
    {
      kind: 'Callback',
      name: 'onRenderedRangeChange',
      description: 'Fires only when the rendered range changes.',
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
    const select = (label: string, values: readonly number[]) => {
      const el = doc.createElement('select');
      for (const value of values)
        el.add(new Option(String(value), String(value)));
      const wrap = doc.createElement('label');
      wrap.append(label + ' ', el);
      return { el, wrap };
    };
    const counts = select('Row count', [100, 10000, 100000, 1000000]);
    counts.el.value = '100000';
    const heights = select('Row height', [24, 32, 48]);
    heights.el.value = '32';
    const toggle = doc.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = true;
    const toggleLabel = doc.createElement('label');
    toggleLabel.append(toggle, ' Virtualization');
    const warning = doc.createElement('p');
    warning.setAttribute('role', 'alert');
    const readout = doc.createElement('output');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-label', 'Row readout');
    const scroller = doc.createElement('div');
    scroller.setAttribute('role', 'grid');
    scroller.setAttribute('aria-label', 'Tickets');
    scroller.tabIndex = 0;
    scroller.style.cssText = `height:${VIEWPORT}px;overflow:auto;position:relative;border:1px solid #8886`;
    const spacer = doc.createElement('div');
    spacer.style.position = 'relative';
    scroller.append(spacer);

    const virtualizer = createRowVirtualizer({
      rowCount: 100000,
      rowHeight: 32,
      viewportHeight: VIEWPORT,
    });
    const render = () => {
      const rowCount = Number(counts.el.value);
      const rowHeight = Number(heights.el.value);
      const { start, end } = virtualizer.getRenderedRowRange();
      spacer.style.height = `${virtualizer.getTotalHeight()}px`;
      scroller.setAttribute(
        'aria-rowcount',
        String(ariaRowCount(rowCount, 'exact', 0)),
      );
      const rows: HTMLElement[] = [];
      for (let index = start; index < end; index++) {
        const row = doc.createElement('div');
        row.setAttribute('role', 'row');
        row.setAttribute('aria-rowindex', String(index + 1));
        row.style.cssText = `position:absolute;left:0;right:0;display:flex;top:${index * rowHeight}px;height:${rowHeight}px`;
        for (let c = 0; c < COLUMNS; c++) {
          const cell = doc.createElement('span');
          cell.setAttribute('role', 'gridcell');
          cell.style.flex = '1';
          cell.textContent =
            c === 0 ? `Ticket ${index + 1}` : `C${c + 1}-${index + 1}`;
          row.append(cell);
        }
        rows.push(row);
      }
      spacer.replaceChildren(...rows);
      readout.value = `Total rows: ${rowCount}, rendered: ${rows.length}, first ${end > start ? start : 'none'}, last ${end > start ? end - 1 : 'none'}`;
    };
    virtualizer.onRenderedRangeChange(render);
    const apply = () => {
      let rowCount = Number(counts.el.value);
      const on = toggle.checked;
      const capped = !on && rowCount > UNVIRTUALIZED_CAP;
      if (capped) rowCount = UNVIRTUALIZED_CAP;
      warning.textContent = capped
        ? `Virtualization is off: rendering is capped at ${UNVIRTUALIZED_CAP} rows.`
        : '';
      virtualizer.setRowCount(rowCount);
      virtualizer.setRowHeight(Number(heights.el.value));
      virtualizer.setRowVirtualization(on);
      render();
    };
    counts.el.addEventListener('change', apply);
    heights.el.addEventListener('change', apply);
    toggle.addEventListener('change', apply);
    scroller.addEventListener('scroll', () =>
      virtualizer.setScrollTop(scroller.scrollTop),
    );
    target.append(
      counts.wrap,
      heights.wrap,
      toggleLabel,
      warning,
      readout,
      scroller,
    );
    apply();
  },
} satisfies Example;
