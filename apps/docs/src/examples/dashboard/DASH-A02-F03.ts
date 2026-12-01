import {
  createPanelModel,
  duplicateIdStrategies,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { createPanelView } from '../../lib/panel-demo.js';

const source = `const model = createPanelModel({ columns: 12, duplicateIdStrategy: 'rename' });
model.on('panelIdConflict', ({ id, strategy, resolvedId }) => log(id, strategy, resolvedId));
model.getPanel('alerts'); // normalized definition, or null
model.hasPanel('alerts'); // boolean, never throws
model.addPanel({ id: 'orders' }); // 'error' rejects, 'rename' -> orders-2, 'replace' swaps`;

export default {
  featureId: 'DASH-A02-F03',
  title: 'Panel identity, lookup and duplicate-id handling',
  description:
    'A dashboard with five panels, a lookup input and a button that adds a panel with the duplicate id "orders".',
  expectedBehavior:
    "Find highlights the matching panel and shows its normalized definition without moving focus; Focus panel moves focus to its header. With 'error' the duplicate is rejected, with 'rename' it gets a suffixed id and with 'replace' it replaces the old panel. panelIdConflict fires once in every case.",
  status: 'experimental',
  controls: [
    {
      name: 'duplicateIdStrategy',
      label: 'duplicateIdStrategy',
      type: 'select',
      default: 'error',
      options: duplicateIdStrategies.map((s) => ({ value: s, label: s })),
    },
  ],
  api: [
    { kind: 'Method', name: 'getPanel', type: '(id) => NormalizedPanel | null', description: 'Case-sensitive lookup. Returns a copy.' },
    { kind: 'Method', name: 'hasPanel', type: '(id) => boolean', description: 'Never throws.' },
    { kind: 'Method', name: 'getPanelElement', type: '(id) => HTMLElement | null', description: 'Looks the panel DOM up by its data-panel-id attribute; ids are escaped with panelIdSelector.' },
    { kind: 'Option', name: 'duplicateIdStrategy', type: "'error' | 'rename' | 'replace'", description: 'Outcome when an added panel reuses an id. Default error.' },
    { kind: 'Event', name: 'panelIdConflict', type: '{ id, strategy, resolvedId }', description: 'Fires once per conflict. resolvedId is null when rejected.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const strategy =
      duplicateIdStrategies.find((s) => s === values.duplicateIdStrategy) ??
      'error';
    const model = createPanelModel({ columns: 12, duplicateIdStrategy: strategy });
    const view = createPanelView(doc);
    const settings = {
      designColumns: 12,
      columns: 12,
      rowHeight: 50,
      showGrid: false,
      label: 'Lookup dashboard',
    };
    const log = doc.createElement('ul');
    log.setAttribute('aria-label', 'panelIdConflict events');
    model.on('panelIdConflict', (conflict) => {
      if (conflict.strategy === 'replace') view.discard(conflict.id);
      const li = doc.createElement('li');
      li.textContent = JSON.stringify(conflict);
      log.append(li);
    });
    model.setPanels([
      { id: 'revenue', title: 'Revenue', x: 0, y: 0, w: 4, h: 2 },
      { id: 'orders', title: 'Orders', x: 4, y: 0, w: 4, h: 2 },
      { id: 'traffic', title: 'Traffic', x: 8, y: 0, w: 4, h: 1 },
      { id: 'alerts', title: 'Alerts', x: 8, y: 1, w: 4, h: 1 },
      { id: 'users', title: 'Users', x: 0, y: 2, w: 6, h: 1 },
    ]);
    const refresh = () => view.update(model.getPanels(), settings);

    const label = doc.createElement('label');
    label.textContent = 'Panel id to look up ';
    const input = doc.createElement('input');
    input.type = 'text';
    input.value = 'alerts';
    label.append(input);
    const out = doc.createElement('pre');
    out.setAttribute('aria-live', 'polite');

    const find = () => {
      const panel = model.getPanel(input.value);
      view.highlight(panel ? panel.id : null);
      out.textContent = panel
        ? JSON.stringify(panel, null, 2)
        : `getPanel(${JSON.stringify(input.value)}) returned null`;
    };

    target.append(
      label,
      action(doc, 'Find', find),
      action(doc, 'Focus panel', () => {
        if (model.hasPanel(input.value)) view.focusPanel(input.value);
      }),
      action(doc, "Add duplicate 'orders' panel", () => {
        const bottom = model
          .getPanels()
          .reduce((max, p) => Math.max(max, p.y + p.h), 0);
        const outcome = model.addPanel({
          id: 'orders',
          title: 'Orders (duplicate)',
          x: 0,
          y: bottom,
          w: 6,
          h: 1,
        });
        refresh();
        out.textContent = `addPanel -> ${JSON.stringify(outcome)}`;
      }),
      out,
      view.element,
      log,
    );
    refresh();
    find();
  },
} satisfies Example;