import { createGrid, createPivotMode } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const pivot = createPivotMode(grid, {
  columns: [
    { id: 'region', enableRowGroup: true },
    { id: 'revenue', enableValue: true },
  ],
  pivot: { rowFields: ['region'], valueFields: [{ columnId: 'revenue' }] },
  onPivotModeChange: (e) => console.log(e),
});
pivot.setPivotEnabled(true);`;

const regions = [
  'Africa',
  'Asia',
  'Europe',
  'North America',
  'Oceania',
  'South America',
];

export default {
  featureId: 'GRID-A18-F01',
  title: 'Pivot mode toggle',
  description:
    'Switch 5,000 orders between a flat view and revenue summarized by region.',
  expectedBehavior:
    'Pivot mode shows one row per region with a revenue sum. Turning it off restores the 5,000 flat rows. Each change logs one event.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'setPivotEnabled',
      description: 'Turns pivot mode on or off.',
    },
    {
      kind: 'Method',
      name: 'isPivotEnabled',
      description: 'Reads the pivot mode state.',
    },
    {
      kind: 'Event',
      name: 'onPivotModeChange',
      description: 'Fires once per change with previous and enabled.',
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
    const doc = target.ownerDocument;
    let seed = 5000;
    const rand = (n: number) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed % n;
    };
    const rows = Array.from({ length: 5000 }, (_, i) => ({
      id: i + 1,
      region: regions[rand(regions.length)] as string,
      product: `Product ${1 + rand(20)}`,
      revenue: 10 + rand(990),
    }));
    const grid = createGrid({
      batching: 'sync',
      rows,
      getRowId: (r) => r.id,
      columns: [
        { id: 'id', field: 'id' },
        { id: 'region', field: 'region' },
        { id: 'product', field: 'product' },
        { id: 'revenue', field: 'revenue' },
      ],
    });

    const toggle = doc.createElement('input');
    toggle.type = 'checkbox';
    toggle.setAttribute('role', 'switch');
    toggle.setAttribute('aria-checked', 'false');
    toggle.id = 'pivot-mode-switch';
    const label = doc.createElement('label');
    label.htmlFor = toggle.id;
    label.textContent = 'Pivot mode';
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-label', 'Pivot announcement');
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Pivot event log');
    const scroller = doc.createElement('div');
    scroller.style.cssText = 'max-height:16rem;overflow:auto';
    const table = doc.createElement('table');
    table.setAttribute('aria-label', 'Orders');
    scroller.append(table);

    const cell = (tag: 'th' | 'td', text: string) => {
      const c = doc.createElement(tag);
      if (tag === 'th') c.scope = 'col';
      c.textContent = text;
      return c;
    };
    const line = (tag: 'th' | 'td', texts: string[]) => {
      const tr = doc.createElement('tr');
      for (const t of texts) tr.append(cell(tag, t));
      return tr;
    };
    let flatScroll = 0;
    const draw = () => {
      table.replaceChildren();
      if (pivot.isPivotEnabled()) {
        table.append(line('th', ['Region', 'Orders', 'Revenue (sum)']));
        for (const r of pivot.getPivotRows())
          table.append(
            line('td', [
              r.label,
              String(r.count),
              String(r.values.revenue ?? ''),
            ]),
          );
      } else {
        table.append(line('th', ['Order', 'Region', 'Product', 'Revenue']));
        for (const r of grid.getVisibleRows().slice(0, 20))
          table.append(
            line('td', [String(r.id), r.region, r.product, String(r.revenue)]),
          );
      }
      status.textContent = pivot.getAnnouncement();
    };
    const pivot = createPivotMode(grid, {
      columns: [
        { id: 'region', enableRowGroup: true, enablePivot: true },
        { id: 'revenue', enableValue: true },
      ],
      pivot: {
        rowFields: ['region'],
        valueFields: [{ columnId: 'revenue', aggregate: 'sum' }],
      },
      beforeToggle: () => {
        if (!pivot.isPivotEnabled()) flatScroll = scroller.scrollTop;
      },
      onPivotModeChange: (e) => {
        const item = doc.createElement('li');
        item.textContent = `onPivotModeChange: previous ${String(e.previous)}, enabled ${String(e.enabled)}`;
        log.append(item);
        toggle.checked = e.enabled;
        toggle.setAttribute('aria-checked', String(e.enabled));
        draw();
        scroller.scrollTop = e.enabled ? 0 : flatScroll;
      },
    });
    toggle.addEventListener('change', () =>
      pivot.setPivotEnabled(toggle.checked),
    );
    const reset = doc.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Reset to flat view';
    reset.addEventListener('click', () => pivot.setPivotEnabled(false));
    draw();
    target.append(toggle, label, reset, status, scroller, log);
  },
} satisfies Example;
