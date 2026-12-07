import { ariaRowCount, createRowVirtualizer } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const virtualizer = createRowVirtualizer({
  rowCount: 100_000,
  rowHeight: 32,
  viewportHeight: scroller.clientHeight,
  onRenderedRangeChange: render,
});
spacer.style.height = virtualizer.getTotalHeight() + 'px';
scroller.addEventListener('scroll', () => virtualizer.setScrollTop(scroller.scrollTop));
const { start, end } = virtualizer.getRenderedRowRange();`;

const ROW_HEIGHT = 34;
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
    let rowCount = 100000;
    let on = true;
    const demo = mountGridDemo(target, {
      grid: createPeopleGrid(rowCount),
      label: 'Tickets',
      selection: 'single',
      editable: [],
    });
    const scroller = demo.view.gridElement;
    const warning = demo.output('Virtualization warning', '', 'Warning');
    warning.setAttribute('role', 'alert');
    const readout = demo.output('Row readout', '', 'Virtualizer');

    const virtualizer = createRowVirtualizer({
      rowCount,
      rowHeight: ROW_HEIGHT,
      viewportHeight: scroller.clientHeight || 400,
    });
    const render = () => {
      const { start, end } = virtualizer.getRenderedRowRange();
      scroller.setAttribute(
        'aria-rowcount',
        String(ariaRowCount(rowCount, 'exact', 1)),
      );
      readout.value = `Total rows: ${rowCount}, rendered: ${end - start}, first ${end > start ? start : 'none'}, last ${end > start ? end - 1 : 'none'}`;
    };
    virtualizer.onRenderedRangeChange(render);
    scroller.addEventListener('scroll', () =>
      virtualizer.setScrollTop(scroller.scrollTop),
    );
    const apply = (count: number) => {
      const capped = !on && count > UNVIRTUALIZED_CAP;
      rowCount = capped ? UNVIRTUALIZED_CAP : count;
      warning.value = capped
        ? `Virtualization is off: rendering is capped at ${UNVIRTUALIZED_CAP} rows.`
        : '';
      virtualizer.setViewportHeight(scroller.clientHeight || 400);
      virtualizer.setRowCount(rowCount);
      virtualizer.setRowVirtualization(on);
      demo.setGrid(createPeopleGrid(rowCount));
      render();
    };
    let chosen = rowCount;
    demo.select(
      'Row count',
      [
        ['100', '100'],
        ['10000', '10000'],
        ['100000', '100000'],
      ],
      (value) => {
        chosen = Number(value);
        apply(chosen);
      },
      '100000',
    );
    demo.toggle('Virtualization', true, (checked) => {
      on = checked;
      apply(chosen);
    });
    apply(chosen);
  },
} satisfies Example;
