import { applyGridTheme, getComputedTokens } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const host = document.querySelector('#grid');
const dispose = applyGridTheme(host);
console.log(getComputedTokens(host));`;

const regions: Record<string, string[]> = {
  Header: [
    '--war-grid-header-bg',
    '--war-grid-header-fg',
    '--war-grid-border',
    '--war-grid-cell-padding-inline',
  ],
  Cell: [
    '--war-grid-bg',
    '--war-grid-fg',
    '--war-grid-border',
    '--war-grid-cell-padding-block',
  ],
};

export default {
  featureId: 'GRID-A25-F01',
  title: 'Default theme from design tokens',
  description:
    'WarGrid renders in the default light theme using shared --war-* tokens.',
  expectedBehavior:
    'Hovering a grid region lists the tokens that style it, and the grid matches the sibling components.',
  controls: [
    {
      name: 'inspector',
      label: 'Toggle token inspector overlay',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'siblings',
      label: 'Show WarUI sibling components',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Function',
      name: 'applyGridTheme',
      description: 'Installs the default theme on a host.',
    },
    {
      kind: 'Function',
      name: 'getComputedTokens',
      description: 'Resolved grid token values of a host.',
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
    const wrap = doc.createElement('div');
    const host = doc.createElement('div');
    applyGridTheme(host, { fallbackTokens: true });
    const grid = doc.createElement('div');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Orders');
    const header = doc.createElement('div');
    header.setAttribute('role', 'row');
    header.style.display = 'flex';
    for (const name of ['Name', 'Amount']) {
      const cell = doc.createElement('div');
      cell.setAttribute('role', 'columnheader');
      cell.dataset.region = 'Header';
      cell.style.flex = '1';
      cell.textContent = name;
      header.append(cell);
    }
    grid.append(header);
    for (let i = 1; i <= 50; i++) {
      const row = doc.createElement('div');
      row.setAttribute('role', 'row');
      row.style.display = 'flex';
      for (const text of [`Order ${i}`, String(i * 10)]) {
        const cell = doc.createElement('div');
        cell.setAttribute('role', 'gridcell');
        cell.dataset.region = 'Cell';
        cell.tabIndex = i === 1 ? 0 : -1;
        cell.style.flex = '1';
        cell.textContent = text;
        row.append(cell);
      }
      grid.append(row);
    }
    const scroller = doc.createElement('div');
    scroller.style.maxHeight = '240px';
    scroller.style.overflow = 'auto';
    scroller.append(grid);
    host.append(scroller);
    wrap.append(host);

    if (values.siblings === true) {
      const row = doc.createElement('div');
      row.style.margin = '0.75rem 0';
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Save changes';
      button.style.background = 'var(--war-color-primary)';
      button.style.color = 'var(--war-color-on-primary)';
      const input = doc.createElement('input');
      input.type = 'text';
      input.setAttribute('aria-label', 'Search orders');
      row.append(button, input);
      wrap.append(row);
    }

    if (values.inspector === true) {
      const status = doc.createElement('p');
      status.setAttribute('role', 'status');
      status.setAttribute('aria-label', 'Hovered tokens');
      status.textContent = 'Hover a grid region';
      grid.addEventListener('mouseover', (event) => {
        const el = event.target;
        const region =
          el instanceof Element
            ? el.closest<HTMLElement>('[data-region]')?.dataset.region
            : undefined;
        if (region)
          status.textContent = `${region}: ${(regions[region] ?? []).join(', ')}`;
      });
      const panel = doc.createElement('section');
      panel.setAttribute('aria-label', 'Token inspector');
      const list = doc.createElement('ul');
      for (const [name, value] of Object.entries(getComputedTokens(host))) {
        const item = doc.createElement('li');
        item.textContent = `${name}: ${value || '(unset)'}`;
        list.append(item);
      }
      panel.append(status, list);
      wrap.append(panel);
    }
    target.append(wrap);
  },
} satisfies Example;
