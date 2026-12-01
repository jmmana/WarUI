import {
  DashboardLayoutModel,
  type DashboardCompactType,
  type DashboardLayoutItem,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { createBoard, dashboardColumns } from '../../lib/dashboard-demo.js';

const source = `const model = new DashboardLayoutModel(tiles, { compactType: 'horizontal' });
model.addItem({ id: 'tile-1', x: 11, y: 0, w: 1, h: 1 }); // queues on the right
model.setCompactType('vertical'); // re-resolves deterministically
// Right-to-left is a view concern: logical x = 0 is the start edge.
board.dir = 'rtl';`;

const tiles: DashboardLayoutItem[] = [
  { id: 'a', x: 1, y: 0, w: 2, h: 1 },
  { id: 'b', x: 5, y: 0, w: 3, h: 1 },
  { id: 'c', x: 10, y: 0, w: 2, h: 1 },
  { id: 'd', x: 3, y: 1, w: 2, h: 1 },
  { id: 'e', x: 7, y: 1, w: 2, h: 1 },
  { id: 'f', x: 0, y: 2, w: 3, h: 1 },
  { id: 'g', x: 6, y: 2, w: 2, h: 1 },
  { id: 't', x: 9, y: 1, w: 2, h: 2 },
];
const maxTiles = 6;

export default {
  featureId: 'DASH-A01-F14',
  title: 'Horizontal compaction',
  description:
    'Items float left to the lowest free x on their row band, so new tiles queue on the right.',
  expectedBehavior:
    'Items move left until they collide or reach x=0, and y never changes. Items are processed by (x, y, id). Switching compaction type re-resolves the layout deterministically. In RTL the layout keeps its logical x values and the view mirrors them, so compaction is toward the visual start edge. Reading order is recomputed as (y, x).',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'compactType',
      type: "'vertical' | 'horizontal' | 'none'",
      description: "'horizontal' floats items toward logical x = 0.",
    },
    {
      kind: 'Method',
      name: 'setCompactType',
      description: 'Re-resolves the current layout for the new type.',
    },
    {
      kind: 'Method',
      name: 'addItem',
      description: 'Adds an item and re-resolves the layout.',
    },
    {
      kind: 'Event',
      name: 'layoutChange',
      description: 'Carries the new layout and every item that moved.',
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
    const model = new DashboardLayoutModel(tiles, {
      compactType: 'horizontal',
    });
    const board = createBoard(doc, { label: 'Status board', minRows: 4 });
    const mode = doc.createElement('select');
    mode.add(new Option('Horizontal', 'horizontal'));
    mode.add(new Option('Vertical', 'vertical'));
    mode.add(new Option('None', 'none'));
    const modeLabel = doc.createElement('label');
    modeLabel.append('Compaction type ', mode);
    const rtl = doc.createElement('input');
    rtl.type = 'checkbox';
    const rtlLabel = doc.createElement('label');
    rtlLabel.append(rtl, ' Right-to-left');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Layout change');
    status.setAttribute('aria-live', 'polite');
    status.value = 'No change yet';
    let count = 0;
    const add = action(doc, 'Add tile', () => {
      const n = count++;
      model.addItem({
        id: `tile-${n + 1}`,
        x: dashboardColumns - 1,
        y: n % 3,
        w: 1,
        h: 1,
      });
      add.disabled = count >= maxTiles;
    });
    model.onLayoutChange((change) => {
      const ids = change.moved.map((entry) => entry.id).join(', ');
      status.value = `layoutChange: ${change.moved.length} moved (${ids || 'none'})`;
      board.render(change.layout, true);
    });
    mode.addEventListener('change', () =>
      model.setCompactType(mode.value as DashboardCompactType),
    );
    rtl.addEventListener('change', () => {
      board.element.dir = rtl.checked ? 'rtl' : 'ltr';
    });
    target.append(modeLabel, rtlLabel, add, status, board.element);
    board.render(model.getLayout(), false);
  },
} satisfies Example;