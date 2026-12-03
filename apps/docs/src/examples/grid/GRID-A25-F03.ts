import {
  gridForcedColorsCss,
  gridForcedColorsMap,
  gridHighContrastCss,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const css = gridHighContrastCss() + gridForcedColorsCss();
host.setAttribute('data-war-theme', 'high-contrast');`;

export default {
  featureId: 'GRID-A25-F03',
  title: 'High-contrast theme and forced colors',
  description:
    'A high-contrast theme with non-color state cues and forced-colors support.',
  expectedBehavior:
    'Selected, focused, error and sorted states stay distinguishable without color. Forced colors map them to system colors.',
  controls: [
    {
      name: 'theme',
      label: 'Grid contrast theme',
      type: 'select',
      default: 'normal',
      options: [
        { value: 'normal', label: 'Normal light' },
        { value: 'high-contrast', label: 'High contrast' },
      ],
    },
    {
      name: 'forced',
      label: 'Simulate forced colors',
      type: 'checkbox',
      default: false,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const forced = values.forced === true;
    const style = doc.createElement('style');
    style.textContent =
      gridHighContrastCss('[data-war-hc-demo]') +
      (forced
        ? gridForcedColorsCss('[data-war-hc-demo]', { emulate: true })
        : gridForcedColorsCss('[data-war-hc-demo]')) +
      '[data-war-hc-demo]{background:var(--war-color-surface,#fff);color:var(--war-color-on-surface,#000);padding:0.5rem}' +
      '[data-war-hc-demo] [role=row]{display:flex;gap:0.5rem}' +
      '[data-war-hc-demo] [role=columnheader],[data-war-hc-demo] [role=gridcell]{flex:1;padding:0.25rem}';
    const grid = doc.createElement('div');
    grid.setAttribute('data-war-hc-demo', '');
    grid.setAttribute('data-war-grid', '');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Orders');
    if (values.theme === 'high-contrast')
      grid.setAttribute('data-war-theme', 'high-contrast');
    if (forced) grid.setAttribute('data-forced-colors', 'true');

    const header = doc.createElement('div');
    header.setAttribute('role', 'row');
    const nameHead = doc.createElement('div');
    nameHead.setAttribute('role', 'columnheader');
    nameHead.setAttribute('aria-sort', 'none');
    const sort = doc.createElement('button');
    sort.type = 'button';
    sort.textContent = 'Sort by Name';
    sort.addEventListener('click', () => {
      const next =
        nameHead.getAttribute('aria-sort') === 'ascending'
          ? 'descending'
          : 'ascending';
      nameHead.setAttribute('aria-sort', next);
      arrow.textContent = next === 'ascending' ? ' ▲' : ' ▼';
    });
    const arrow = doc.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    nameHead.append(sort, arrow);
    const amountHead = doc.createElement('div');
    amountHead.setAttribute('role', 'columnheader');
    amountHead.textContent = 'Amount';
    header.append(nameHead, amountHead);
    grid.append(header);

    const rows: [string, string, boolean, boolean][] = [
      ['Order 1', '10', true, false],
      ['Order 2', 'n/a', false, true],
      ['Order 3', '30', false, false],
    ];
    rows.forEach(([name, amount, selected, error], i) => {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.setAttribute('aria-selected', String(selected));
      const a = doc.createElement('div');
      a.setAttribute('role', 'gridcell');
      a.tabIndex = i === 0 ? 0 : -1;
      if (selected) {
        const check = doc.createElement('span');
        check.setAttribute('aria-hidden', 'true');
        check.textContent = '✓ ';
        a.append(check);
      }
      a.append(doc.createTextNode(name));
      const b = doc.createElement('div');
      b.setAttribute('role', 'gridcell');
      b.tabIndex = -1;
      if (error) {
        b.setAttribute('aria-invalid', 'true');
        const icon = doc.createElement('span');
        icon.setAttribute('role', 'img');
        icon.setAttribute('aria-label', 'Error');
        icon.setAttribute('data-icon', '');
        icon.textContent = '⚠ ';
        b.append(icon);
      }
      b.append(doc.createTextNode(amount));
      row.append(a, b);
      grid.append(row);
    });
    const legend = doc.createElement('ul');
    legend.setAttribute('aria-label', 'State indicators');
    for (const [state, info] of Object.entries(gridForcedColorsMap)) {
      const item = doc.createElement('li');
      item.textContent = `${state}: ${info.indicator} (${info.systemColor})`;
      legend.append(item);
    }
    target.append(style, grid, legend);
  },
} satisfies Example;
