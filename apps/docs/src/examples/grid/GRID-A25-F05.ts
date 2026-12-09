import {
  anchorScrollTop,
  createGrid,
  createGridDensity,
  gridDensityTokens,
  type GridDensity,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const density = createGridDensity(host, { density: 'normal' });
density.setDensity('compact');`;
const viewportHeight = 300;
const total = 10000;

export default {
  featureId: 'GRID-A25-F05',
  title: 'Density modes',
  description:
    'Switch compact, normal and comfortable density on a virtualized list.',
  expectedBehavior:
    'Row height changes while the first visible row stays anchored.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'createGridDensity',
      description: 'Applies a density to a host element.',
    },
    {
      kind: 'Event',
      name: 'densitychange',
      description: 'Fires when the density changes.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    type Row = { id: number };
    const demo = mountGridDemo<Row>(target, {
      grid: createGrid<Row>({
        batching: 'sync',
        getRowId: (row) => String(row.id),
        rows: Array.from({ length: total }, (_, i) => ({ id: i + 1 })),
        columns: [
          {
            id: 'row',
            header: 'Row',
            width: 240,
            valueGetter: (row) => `Row ${row.id}`,
          },
        ],
      }),
      label: 'Rows',
      height: viewportHeight,
    });
    const host = demo.view.element;
    const viewport = demo.view.gridElement;
    const density = createGridDensity(host, { density: 'normal' });
    const height = () => gridDensityTokens[density.getDensity()].rowHeight;
    const applyRowHeight = () => {
      host.style.setProperty('--war-grid-row-height', `${height()}px`);
      demo.refresh();
    };
    let first = 5000;
    const readout = demo.output('Density readout', '', 'Density');
    const show = () => {
      const h = height();
      readout.value = `Row height ${h}px, first visible row ${first + 1}, ${Math.ceil(viewportHeight / h)} rows visible`;
    };
    viewport.addEventListener('scroll', () => {
      first = Math.floor(viewport.scrollTop / height());
      show();
    });
    const buttons = new Map<GridDensity, HTMLButtonElement>();
    const mark = () => {
      for (const [name, b] of buttons)
        b.setAttribute('aria-pressed', String(name === density.getDensity()));
    };
    for (const [name, label] of [
      ['compact', 'Compact'],
      ['normal', 'Normal'],
      ['comfortable', 'Comfortable'],
    ] as const)
      buttons.set(
        name,
        demo.button(
          label,
          () => {
            const old = height();
            const anchor = first * old;
            density.setDensity(name);
            applyRowHeight();
            viewport.scrollTop = anchorScrollTop(anchor, old, height());
            first = Math.floor(viewport.scrollTop / height());
            show();
            mark();
          },
          { pressed: name === 'normal' },
        ),
      );
    applyRowHeight();
    viewport.scrollTop = first * height();
    show();
  },
} satisfies Example;
