import {
  DashboardLayoutModel,
  type DashboardCollisionMode,
  type DashboardCompactType,
  type DashboardLayoutItem,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import {
  cellAt,
  createBoard,
  dashboardColumns,
} from '../../lib/dashboard-demo.js';

const source = `const model = new DashboardLayoutModel(frame, {
  compactType: 'none',
  collisionMode: 'push',
});
model.addItem({ id: 'item-1', x: 3, y: 2, w: 2, h: 2 }); // exact cell if free
model.setCompactType('vertical'); // collapses the holes`;

const frame: DashboardLayoutItem[] = [
  { id: 'top', x: 0, y: 0, w: 12, h: 1 },
  { id: 'left', x: 0, y: 1, w: 1, h: 5 },
  { id: 'right', x: 11, y: 1, w: 1, h: 5 },
  { id: 'bottom', x: 0, y: 6, w: 12, h: 1 },
];

export default {
  featureId: 'DASH-A01-F15',
  title: 'Free placement (no compaction)',
  description:
    'With compactType none, items stay exactly where they are placed and holes are preserved.',
  expectedBehavior:
    'Clicking a cell (or using the Column and Row fields) places a 2x2 item at that exact cell if it is free, clamped to the right edge. Existing holes never close and the container height is the maximum y+h. Placing onto an occupied cell defers to collisionMode: push moves the existing items down, overlap allows the overlap. Switching to vertical collapses the holes. Empty cells are not focusable.',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'compactType',
      type: "'vertical' | 'horizontal' | 'none'",
      description: "'none' keeps every item where it is placed.",
    },
    {
      kind: 'Option',
      name: 'collisionMode',
      type: "'push' | 'overlap'",
      description:
        'How a collision is resolved when nothing compacts. Defaults to push.',
    },
    {
      kind: 'Method',
      name: 'addItem',
      description: 'Places an item at its exact cell, deferring to collisionMode.',
    },
    {
      kind: 'Function',
      name: 'dashboardLayoutHeight',
      description: 'Container height in rows: max(y + h).',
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
    const model = new DashboardLayoutModel(frame, { compactType: 'none' });
    const board = createBoard(doc, { label: 'Wall layout', minRows: 8 });
    const mode = doc.createElement('select');
    mode.add(new Option('None', 'none'));
    mode.add(new Option('Vertical', 'vertical'));
    mode.add(new Option('Horizontal', 'horizontal'));
    const modeLabel = doc.createElement('label');
    modeLabel.append('Compaction type ', mode);
    const collision = doc.createElement('select');
    collision.add(new Option('Push', 'push'));
    collision.add(new Option('Overlap', 'overlap'));
    const collisionLabel = doc.createElement('label');
    collisionLabel.append('Collision mode ', collision);
    const column = doc.createElement('input');
    column.type = 'number';
    column.min = '0';
    column.max = String(dashboardColumns - 1);
    column.value = '3';
    const columnLabel = doc.createElement('label');
    columnLabel.append('Column ', column);
    const row = doc.createElement('input');
    row.type = 'number';
    row.min = '0';
    row.value = '2';
    const rowLabel = doc.createElement('label');
    rowLabel.append('Row ', row);
    const height = doc.createElement('output');
    height.setAttribute('aria-label', 'Container height');
    const last = doc.createElement('output');
    last.setAttribute('aria-label', 'Last placement');
    last.setAttribute('aria-live', 'polite');
    let count = 0;
    let moved = '';
    model.onLayoutChange((change) => {
      moved = change.moved.map((entry) => entry.id).join(', ');
      board.render(change.layout, true);
      height.value = `Container height: ${model.getHeight()} rows`;
    });
    const place = (x: number, y: number) => {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const id = `item-${++count}`;
      model.addItem({
        id,
        x: Math.min(Math.max(0, Math.floor(x)), dashboardColumns - 2),
        y: Math.max(0, Math.floor(y)),
        w: 2,
        h: 2,
      });
      const added = model.getLayout().find((entry) => entry.id === id);
      last.value = `Placed ${id} at x ${added?.x}, y ${added?.y}; moved: ${moved || 'none'}`;
    };
    board.element.addEventListener('click', (event) => {
      const cell = cellAt(board.element, event);
      place(cell.x, cell.y);
    });
    mode.addEventListener('change', () =>
      model.setCompactType(mode.value as DashboardCompactType),
    );
    collision.addEventListener('change', () =>
      model.setCollisionMode(collision.value as DashboardCollisionMode),
    );
    target.append(
      modeLabel,
      collisionLabel,
      columnLabel,
      rowLabel,
      action(doc, 'Place 2x2 item', () =>
        place(column.valueAsNumber, row.valueAsNumber),
      ),
      height,
      last,
      board.element,
    );
    board.render(model.getLayout(), false);
    height.value = `Container height: ${model.getHeight()} rows`;
  },
} satisfies Example;