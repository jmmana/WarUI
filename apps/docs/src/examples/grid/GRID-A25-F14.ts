import { createAutoHeightLayout } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `const layout = createAutoHeightLayout({
  layout: 'auto-height',
  rowCount: rows.length,
  minVisibleRows: 3,
  maxVisibleRows: 10,
});
layout.applyTo(container);`;

export default {
  featureId: 'GRID-A25-F14',
  title: 'Bounded auto-height',
  description:
    'The grid grows with its rows between a minimum and a maximum number of rows.',
  expectedBehavior:
    'With few rows the height keeps three rows; above ten rows it stops growing and scrolls.',
  controls: [
    {
      name: 'rows',
      label: 'Rows',
      type: 'number',
      default: 5,
      min: 0,
      max: 500,
    },
  ],
  api: [
    {
      kind: 'Property',
      name: 'minVisibleRows',
      description: 'Smallest number of rows shown.',
    },
    {
      kind: 'Property',
      name: 'maxVisibleRows',
      description: 'Rows after which the grid scrolls.',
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
    const layout = createAutoHeightLayout({
      layout: 'auto-height',
      rowCount: total,
      minVisibleRows: 3,
      maxVisibleRows: 10,
    });
    const demo = mountGridDemo(target, {
      grid: createPeopleGrid(total),
      height: layout.getHeight(),
    });
    demo.stat('Grid height', `${layout.getHeight()}px`);
    demo.stat('Virtualized', layout.isVirtualized() ? 'yes' : 'no');
  },
} satisfies Example;
