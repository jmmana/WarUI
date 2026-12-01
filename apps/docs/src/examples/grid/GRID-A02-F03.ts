import { defineWarGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';

const source = `import { defineWarGrid } from '@warlockcode/warui-core';
defineWarGrid();
const el = document.createElement('war-grid');
el.setAttribute('theme', 'dark');
el.setAttribute('row-height', '32');
el.rowData = [{ id: 1, name: 'Product 1' }];
el.addEventListener('war-cell-click', (e) => console.log(e.detail));
document.body.append(el);`;

type GridEl = HTMLElement & { rowData: Record<string, unknown>[] };
const make = (prefix: string): Record<string, unknown>[] =>
  Array.from({ length: 5 }, (_, i) => ({
    id: i + 1,
    name: `${prefix} ${i + 1}`,
  }));

export default {
  featureId: 'GRID-A02-F03',
  title: '<war-grid> custom element',
  description:
    'Use the grid as a standards-based custom element with attributes, properties and DOM events.',
  expectedBehavior:
    'Attribute changes apply live. Removing the element disposes the grid. Re-appending restores it with its last property state. Events show up in the log.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'defineWarGrid',
      description: 'Registers <war-grid>. Safe to call twice.',
    },
    {
      kind: 'Attribute',
      name: 'row-height, theme, selection-mode',
      description: 'Simple options, kept in sync with properties.',
    },
    {
      kind: 'Property',
      name: 'config, rowData, api',
      description: 'Complex data and the headless grid.',
    },
    {
      kind: 'Event',
      name: 'war-cell-click, war-selection-change',
      description: 'Bubbling, composed CustomEvents.',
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
    const tag = defineWarGrid();
    const el = doc.createElement(tag) as GridEl;
    el.setAttribute('aria-label', 'Products');
    el.setAttribute('theme', 'light');
    el.setAttribute('row-height', '24');
    el.setAttribute('selection-mode', 'single');
    el.rowData = make('Product');
    const stage = doc.createElement('div');
    stage.append(el);
    const log = doc.createElement('ul');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'Event log');
    const note = (text: string) => {
      const item = doc.createElement('li');
      item.textContent = text;
      log.append(item);
    };
    el.addEventListener('war-cell-click', (e) =>
      note(`war-cell-click ${JSON.stringify((e as CustomEvent).detail)}`),
    );
    el.addEventListener('war-selection-change', (e) =>
      note(`war-selection-change ${JSON.stringify((e as CustomEvent).detail)}`),
    );
    let updates = 0;
    target.append(
      action(doc, 'Edit row-height', () => {
        el.setAttribute(
          'row-height',
          el.getAttribute('row-height') === '24' ? '48' : '24',
        );
      }),
      action(doc, 'Switch theme', () => {
        el.setAttribute(
          'theme',
          el.getAttribute('theme') === 'dark' ? 'light' : 'dark',
        );
      }),
      action(doc, 'Assign new rowData', () => {
        updates++;
        el.rowData = make(`Updated ${updates}`);
      }),
      action(doc, 'Remove element', () => el.remove()),
      action(doc, 'Re-append element', () => stage.append(el)),
      stage,
      log,
    );
  },
} satisfies Example;
