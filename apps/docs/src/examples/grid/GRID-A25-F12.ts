import { createAutoHeightLayout } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const layout = createAutoHeightLayout({ layout: 'auto-height', rowCount: 5 });
layout.onHeightChange(({ height }) => (el.style.height = height + 'px'));`;

export default {
  featureId: 'GRID-A25-F12',
  title: 'Auto-height layout',
  description:
    'The grid grows to fit all rows with no inner vertical scrollbar; the page scrolls instead.',
  expectedBehavior:
    'The grid height tracks the row count. With pagination on, the height fits the current page. A banner suggests a fixed height once the row count exceeds the threshold.',
  controls: [
    {
      name: 'rows',
      label: 'Row count',
      type: 'number',
      default: 5,
      min: 0,
      max: 500,
    },
    {
      name: 'layout',
      label: 'Layout',
      type: 'select',
      default: 'auto-height',
      options: [
        { value: 'fixed', label: 'Fixed' },
        { value: 'auto-height', label: 'Auto-height' },
      ],
    },
    { name: 'paging', label: 'Pagination', type: 'checkbox', default: false },
  ],
  api: [
    {
      kind: 'Method',
      name: 'createAutoHeightLayout',
      description: 'Computes grid height and bypasses virtualization.',
    },
    {
      kind: 'Event',
      name: 'heightchange',
      description: 'Fires when the grid height or layout changes.',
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
    const total = Math.max(0, Math.min(500, Number(values.rows) || 0));
    const pageSize = 10;
    const shown = values.paging ? Math.min(total, pageSize) : total;
    const auto = values.layout === 'auto-height';
    const layout = createAutoHeightLayout({
      layout: auto ? 'auto-height' : 'fixed',
      rowCount: shown,
      development: false,
    });
    const grid = createPeopleGrid(total, {
      ...(values.paging && { pipeline: { pageSize, pageIndex: 0 } }),
    });
    const demo = mountGridDemo(target, {
      grid,
      height: layout.getHeight(),
    });
    const height = demo.stat('Grid height', `${layout.getHeight()}px`);
    demo.stat('Rendered rows', String(shown));
    const info = demo.output(
      'Layout banner',
      layout.getBanner() ?? 'Row count is within the auto-height threshold.',
      'Layout',
    );
    info.dataset.layout = layout.getLayout();
    info.dataset.height = String(layout.getHeight());
    height.set(`${layout.getHeight()}px`);
    demo.output(
      'Row count (ARIA)',
      `aria-rowcount ${layout.getAriaRowCount()}`,
      'Layout',
    );
  },
} satisfies Example;
