import { constrainSize, type ConstrainedItem } from '@warlockcode/warui-core';
import { dashboardExample, lines, num, sel, statusLine } from '../../lib/dashboard-demo.js';

const widgets: ConstrainedItem[] = [
  { id: 'chart', x: 0, y: 0, w: 4, h: 2, minW: 3, maxW: 8, minH: 2, maxH: 4 },
  { id: 'kpi', x: 4, y: 0, w: 2, h: 1, minW: 2, maxW: 3, minH: 1, maxH: 1 },
  { id: 'table', x: 6, y: 0, w: 6, h: 3, minW: 4, minH: 2 },
];

export default dashboardExample({
  featureId: 'DASH-A01-F05',
  title: 'Item size constraints (minW, maxW, minH, maxH)',
  description: 'Each item can declare size limits that are enforced on every size change.',
  expectedBehavior:
    'Clamp mode applies the nearest allowed size and reports each violation with the requested and applied value. Strict mode rejects the change and keeps the layout unchanged. maxW is capped at columns; minW wins over maxW.',
  controls: [sel('item', 'Item', widgets.map((w) => w.id)), num('w', 'Requested w', 12, 1, 16), num('h', 'Requested h', 6, 1, 10), sel('mode', 'Mode', ['clamp', 'strict'])],
  api: [
    { kind: 'Field', name: 'minW / maxW / minH / maxH', type: 'number', description: 'Size limits in grid units.' },
    { kind: 'Function', name: 'constrainSize', type: '(item, w, h, columns, mode) => { w, h, violations }', description: 'Applies the limits.' },
    { kind: 'Event', name: 'constraintViolation', type: '{ id, axis, requested, applied, action }', description: 'One per violated axis. action is clamped or rejected.' },
  ],
  code: `const r = constrainSize(item, 12, 6, 12, 'clamp');
r.violations; // [{ id, axis: 'w', requested: 12, applied: 8, action: 'clamped' }, ...]`,
  render(target, v, doc) {
    const item = widgets.find((w) => w.id === v.item) ?? (widgets[0] as ConstrainedItem);
    const r = constrainSize(item, Number(v.w), Number(v.h), 12, v.mode === 'strict' ? 'strict' : 'clamp');
    target.append(
      lines(doc, 'Limits', widgets.map((w) => `${w.id}: w ${w.minW ?? 1}-${w.maxW ?? 12}, h ${w.minH ?? 1}-${w.maxH ?? 'unbounded'}`)),
      statusLine(doc, `${item.id} requested ${v.w}x${v.h}, result ${r.w}x${r.h}`),
      lines(doc, 'constraintViolation events', r.violations.length ? r.violations.map((x) => JSON.stringify(x)) : ['none']),
    );
  },
});
