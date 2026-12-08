import {
  applyGridTheme,
  createGrid,
  getComputedTokens,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    type Row = { id: number; amount: number };
    const grid = createGrid<Row>({
      batching: 'sync',
      getRowId: (row) => String(row.id),
      rows: Array.from({ length: 50 }, (_, i) => ({
        id: i + 1,
        amount: (i + 1) * 10,
      })),
      columns: [
        {
          id: 'name',
          header: 'Name',
          width: 220,
          valueGetter: (row) => `Order ${row.id}`,
        },
        { id: 'amount', field: 'amount', header: 'Amount' },
      ],
    });
    const demo = mountGridDemo<Row>(target, {
      grid,
      label: 'Orders',
      height: 280,
    });
    const host = demo.view.element;
    applyGridTheme(host, { fallbackTokens: true });

    let inspector: HTMLElement | undefined;
    let status: HTMLOutputElement | undefined;
    demo.toggle('Toggle token inspector overlay', false, (on) => {
      inspector?.remove();
      inspector = status = undefined;
      if (!on) return;
      inspector = doc.createElement('section');
      inspector.className = 'wgd-box';
      inspector.setAttribute('aria-label', 'Token inspector');
      status = doc.createElement('output');
      status.setAttribute('aria-label', 'Hovered tokens');
      status.value = 'Hover a grid region';
      const list = doc.createElement('ul');
      for (const [name, value] of Object.entries(getComputedTokens(host))) {
        const item = doc.createElement('li');
        item.textContent = `${name}: ${value || '(unset)'}`;
        list.append(item);
      }
      inspector.append(status, list);
      demo.panel.append(inspector);
    });
    demo.view.gridElement.addEventListener('mouseover', (event) => {
      if (!status || !(event.target instanceof Element)) return;
      const region = event.target.closest('[role=columnheader]')
        ? 'Header'
        : event.target.closest('[role=gridcell]')
          ? 'Cell'
          : undefined;
      if (region)
        status.value = `${region}: ${(regions[region] ?? []).join(', ')}`;
    });

    const siblings: HTMLElement[] = [];
    demo.toggle('Show WarUI sibling components', true, (on) => {
      if (on) addSiblings();
      else for (const el of siblings.splice(0)) el.remove();
    });
    function addSiblings() {
      const save = demo.button('Save changes', () => undefined, {
        primary: true,
      });
      const search = demo.input('Search orders', {}, () => undefined);
      siblings.push(save, search.parentElement as HTMLElement);
    }
    addSiblings();
  },
} satisfies Example;
