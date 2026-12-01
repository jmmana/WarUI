import type { Example } from '../../lib/examples.js';
import {
  box,
  constrainItems,
  requestSize,
  resolveConstraints,
  type ConstraintViolation,
  type DashboardItem,
} from '../../lib/dashboard-demo.js';

const source = `import { constrainItems, requestSize } from '@warlockcode/warui-core';

const items = [
  { id: 'chart', x: 0, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
  { id: 'kpi', x: 6, y: 0, w: 3, h: 2, maxW: 3 },
];
const initial = constrainItems(items, { columns: 12 });

const result = requestSize(
  initial[1],
  { w: 5 },
  {
    columns: 12,
    mode: 'strict', // or 'clamp'
    onViolation: (event) => console.log(event), // constraintViolation
  },
);`;

const base: DashboardItem[] = [
  { id: 'chart', x: 0, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
  { id: 'kpi', x: 6, y: 0, w: 3, h: 2, maxW: 3 },
  { id: 'notes', x: 6, y: 2, w: 4, h: 2, minW: 2, maxW: 6, maxH: Infinity },
];

const keys = ['minW', 'maxW', 'minH', 'maxH'] as const;
const limit = (value: number) => (value === Infinity ? '∞' : String(value));
const noop = () => undefined;

export default {
  featureId: 'DASH-A01-F05',
  title: 'Item size constraints',
  description:
    'Items declare minW, maxW, minH and maxH in grid units. The engine clamps or rejects sizes outside the limits.',
  expectedBehavior:
    'In clamp mode, out-of-range sizes are clamped and a constraintViolation event reports the requested and applied value. In strict mode, the change is rejected (action "rejected") and the layout remains unchanged.',
  status: 'experimental',
  controls: [
    {
      name: 'selected',
      label: 'Selected item',
      type: 'select',
      default: 'chart',
      options: [
        { value: 'chart', label: 'Chart' },
        { value: 'kpi', label: 'KPI tile' },
        { value: 'notes', label: 'Notes' },
      ],
    },
    { name: 'w', label: 'Requested w', type: 'number', default: 2, min: 1, max: 20 },
    { name: 'h', label: 'Requested h', type: 'number', default: 2, min: 1, max: 20 },
    { name: 'minW', label: 'minW override (0 = item default)', type: 'number', default: 0, min: 0, max: 20 },
    { name: 'maxW', label: 'maxW override (0 = item default)', type: 'number', default: 0, min: 0, max: 20 },
    { name: 'minH', label: 'minH override (0 = item default)', type: 'number', default: 0, min: 0, max: 20 },
    { name: 'maxH', label: 'maxH override (0 = item default)', type: 'number', default: 0, min: 0, max: 20 },
    { name: 'strict', label: 'Strict mode (reject instead of clamp)', type: 'checkbox', default: false },
  ],
  api: [
    {
      kind: 'Property',
      name: 'item.minW / item.maxW / item.minH / item.maxH',
      type: 'number',
      description:
        'Limits in grid units. maxW is capped at columns; maxH may be Infinity. When min > max, min wins and a warning is logged.',
    },
    {
      kind: 'Function',
      name: 'requestSize',
      type: '(item, size: { w?, h? }, options) => { item, rejected, violations }',
      description:
        'Applies a size change in clamp or strict mode and emits constraintViolation for each violated dimension.',
    },
    {
      kind: 'Function',
      name: 'constrainItems',
      type: '(items, options) => DashboardItem[]',
      description: 'Clamps current sizes, for initial layouts and changed constraints.',
    },
    {
      kind: 'Event',
      name: 'constraintViolation',
      type: '{ itemId, property, constraint, requested, applied, action: "clamped" | "rejected" }',
      description: 'Reports the requested and the applied value.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const columns = 12;
    const selected = String(values.selected);
    const events: ConstraintViolation[] = [];
    const onViolation = (event: ConstraintViolation) => events.push(event);

    const items = base.map((item) => {
      if (item.id !== selected) return item;
      const next: DashboardItem = { ...item };
      for (const key of keys) {
        const value = Number(values[key]);
        if (value > 0) next[key] = value;
      }
      return next;
    });
    const initial = constrainItems(items, { columns, onViolation, warn: noop });
    const result = initial.map((item) =>
      item.id === selected
        ? requestSize(
            item,
            { w: Number(values.w), h: Number(values.h) },
            {
              columns,
              mode: values.strict ? 'strict' : 'clamp',
              onViolation,
              warn: noop,
            },
          ).item
        : item,
    );

    const grid = doc.createElement('div');
    Object.assign(grid.style, {
      display: 'grid',
      gridTemplateColumns: `repeat(${columns}, 1fr)`,
      gridAutoRows: '28px',
      gap: '4px',
    });
    for (const item of result) {
      const c = resolveConstraints(item, columns, noop);
      const label = `${item.id ?? ''} ${item.w}x${item.h} | w ${c.minW}-${limit(c.maxW)}, h ${c.minH}-${limit(c.maxH)}`;
      grid.append(
        box(doc, label, {
          gridColumn: `${item.x + 1} / span ${item.w}`,
          gridRow: `${item.y + 1} / span ${item.h}`,
          background: item.id === selected ? '#2f5fc4' : '#6b7a99',
          color: '#fff',
          padding: '4px',
          overflow: 'hidden',
          fontSize: '12px',
        }),
      );
    }

    const log = doc.createElement('pre');
    log.setAttribute('role', 'log');
    log.setAttribute('aria-label', 'constraintViolation events');
    log.textContent = events.length
      ? events.map((e) => JSON.stringify(e)).join('\n')
      : 'No constraint violations';
    target.replaceChildren(grid, log);
  },
} satisfies Example;