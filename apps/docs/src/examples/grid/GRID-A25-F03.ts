import {
  createGrid,
  gridForcedColorsCss,
  gridForcedColorsMap,
  gridHighContrastCss,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const css = gridHighContrastCss() + gridForcedColorsCss();
host.setAttribute('data-war-theme', 'high-contrast');`;

export default {
  featureId: 'GRID-A25-F03',
  title: 'High-contrast theme and forced colors',
  description:
    'A high-contrast theme with non-color state cues and forced-colors support.',
  expectedBehavior:
    'Selected, focused, error and sorted states stay distinguishable without color. Forced colors map them to system colors.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'gridHighContrastCss',
      description: 'Theme rules for the high-contrast theme.',
    },
    {
      kind: 'Function',
      name: 'gridForcedColorsCss',
      description: 'Forced-colors rules mapping states to system colors.',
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
    const style = doc.createElement('style');
    target.append(style);
    type Row = { id: number; name: string; amount: string };
    const demo = mountGridDemo<Row>(target, {
      grid: createGrid<Row>({
        batching: 'sync',
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
        rows: [
          { id: 1, name: 'Order 1', amount: '10' },
          { id: 2, name: 'Order 2', amount: 'n/a' },
          { id: 3, name: 'Order 3', amount: '30' },
        ],
        columns: [
          { id: 'name', field: 'name', header: 'Name', width: 220 },
          { id: 'amount', field: 'amount', header: 'Amount' },
        ],
      }),
      label: 'Orders',
      height: 180,
      isRowSelected: (_id, row) => row.id === 1,
      renderCell(host, row, columnId, value) {
        if (columnId === 'name' && row.id === 1) {
          const check = doc.createElement('span');
          check.setAttribute('aria-hidden', 'true');
          check.textContent = '✓ ';
          host.append(check, String(value));
          return true;
        }
        if (columnId === 'amount' && value === 'n/a') {
          host.parentElement?.setAttribute('aria-invalid', 'true');
          const icon = doc.createElement('span');
          icon.setAttribute('role', 'img');
          icon.setAttribute('aria-label', 'Error');
          icon.setAttribute('data-icon', '');
          icon.textContent = '⚠ ';
          host.append(icon, value);
          return true;
        }
        return false;
      },
    });
    const grid = demo.view.gridElement;
    // The root carries the theme too, so the grid surface picks up its tokens.
    const hosts = [demo.root, grid];
    for (const host of hosts) host.setAttribute('data-war-hc-demo', '');
    grid.setAttribute('data-war-grid', '');
    const css = (forced: boolean) => {
      style.textContent =
        gridHighContrastCss('[data-war-hc-demo]') +
        gridForcedColorsCss(
          '[data-war-hc-demo]',
          forced ? { emulate: true } : {},
        ) +
        '.wgd[data-war-hc-demo]{background:var(--war-color-surface);color:var(--war-color-on-surface)}';
    };
    css(false);
    demo.select(
      'Grid contrast theme',
      [
        ['normal', 'Normal light'],
        ['high-contrast', 'High contrast'],
      ],
      (value) => {
        for (const host of hosts)
          if (value === 'high-contrast')
            host.setAttribute('data-war-theme', value);
          else host.removeAttribute('data-war-theme');
      },
      'normal',
    );
    demo.toggle('Simulate forced colors', false, (on) => {
      css(on);
      if (on) grid.setAttribute('data-forced-colors', 'true');
      else grid.removeAttribute('data-forced-colors');
    });
    demo.button('Sort by Name', () => demo.grid.toggleSort('name'));
    const legend = doc.createElement('ul');
    legend.setAttribute('aria-label', 'State indicators');
    for (const [state, info] of Object.entries(gridForcedColorsMap)) {
      const item = doc.createElement('li');
      item.textContent = `${state}: ${info.indicator} (${info.systemColor})`;
      legend.append(item);
    }
    demo.box('Non-color cues').append(legend);
  },
} satisfies Example;
