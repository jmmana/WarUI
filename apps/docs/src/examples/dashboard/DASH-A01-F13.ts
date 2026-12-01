import {
  DashboardLayoutModel,
  type DashboardCompactType,
  type DashboardLayoutItem,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { createBoard } from '../../lib/dashboard-demo.js';

const source = `const model = new DashboardLayoutModel(items, { compactType: 'vertical' });
model.onLayoutChange(({ layout, moved }) => render(layout, moved));
model.removeItem('A'); // one layoutChange with every item that rose
model.setCompactType('none'); // holes are preserved`;

const items: DashboardLayoutItem[] = [
  { id: 'A', x: 0, y: 0, w: 4, h: 2 },
  { id: 'B', x: 4, y: 1, w: 4, h: 2 },
  { id: 'C', x: 8, y: 0, w: 4, h: 3 },
  { id: 'D', x: 0, y: 4, w: 4, h: 2 },
  { id: 'E', x: 4, y: 6, w: 4, h: 1 },
  { id: 'F', x: 8, y: 5, w: 2, h: 2 },
  { id: 'G', x: 10, y: 7, w: 2, h: 2 },
  { id: 'H', x: 0, y: 9, w: 6, h: 2 },
];

export default {
  featureId: 'DASH-A01-F13',
  title: 'Vertical compaction',
  description:
    'Items float upward to the highest y where they do not collide, so removing a widget closes the gap.',
  expectedBehavior:
    'On load and after every change, items rise until they collide with another item or reach row 0, and x positions never change. Removing an item emits one layoutChange listing every item that moved. Items are processed by (y, x, id). DOM and reading order follow the compacted (y, x) order and focus stays on the same item. Transitions are skipped when the user prefers reduced motion.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'compactType',
      type: "'vertical' | 'horizontal' | 'none'",
      description: "Vertical compaction is the default. 'none' keeps holes.",
    },
    {
      kind: 'Method',
      name: 'removeItem',
      description:
        'Removes an item and re-resolves the layout in one layoutChange.',
    },
    {
      kind: 'Event',
      name: 'layoutChange',
      description: 'Carries the new layout and every item that moved.',
    },
    {
      kind: 'Function',
      name: 'resolveDashboardLayout',
      description:
        'Pure, deterministic resolution of a layout for a compaction type.',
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
    const model = new DashboardLayoutModel(items, { compactType: 'vertical' });
    const board = createBoard(doc, {
      label: 'Dashboard',
      minRows: 12,
      onRemove: (id) => model.removeItem(id),
    });
    const mode = doc.createElement('select');
    mode.add(new Option('Vertical', 'vertical'));
    mode.add(new Option('None', 'none'));
    const modeLabel = doc.createElement('label');
    modeLabel.append('Compaction type ', mode);
    const animate = doc.createElement('input');
    animate.type = 'checkbox';
    animate.checked = true;
    const animateLabel = doc.createElement('label');
    animateLabel.append(animate, ' Animate transitions');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Layout change');
    status.setAttribute('aria-live', 'polite');
    status.value = 'No change yet';
    const draw = () => board.render(model.getLayout(), animate.checked);
    model.onLayoutChange((change) => {
      const ids = change.moved.map((entry) => entry.id).join(', ');
      status.value = `layoutChange: ${change.moved.length} moved (${ids || 'none'})`;
      draw();
    });
    mode.addEventListener('change', () =>
      model.setCompactType(mode.value as DashboardCompactType),
    );
    target.append(
      modeLabel,
      animateLabel,
      action(doc, 'Reset layout', () => model.reset(items)),
      status,
      board.element,
    );
    draw();
  },
} satisfies Example;