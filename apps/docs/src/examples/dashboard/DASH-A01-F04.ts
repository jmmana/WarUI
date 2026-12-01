import type { Example } from '../../lib/examples.js';
import {
  box,
  containerHeight,
  itemBox,
  resolveGeometry,
  resolvePadding,
} from '../../lib/dashboard-demo.js';

const source = `import { resolveGeometry, itemBox, containerHeight } from '@warlockcode/warui-core';

const geometry = resolveGeometry({
  containerWidth: 480,
  columns: 6,
  rowHeight: 40,
  gap: 12,
  padding: 20, // or [vertical, horizontal] or { top, right, bottom, left }
  rtl: false,
});
const box = itemBox(geometry, { x: 0, y: 0, w: 2, h: 2 });
const height = containerHeight(geometry, layout);`;

const side = (name: string, label: string) =>
  ({
    name,
    label: `${label} (-1 = use shorthand)`,
    type: 'number',
    default: -1,
    min: -1,
    max: 120,
  }) as const;

export default {
  featureId: 'DASH-A01-F04',
  title: 'Container padding',
  description:
    'Adds outer space between the container edge and the outermost dashboard items, with a value per side.',
  expectedBehavior:
    'Items shift inward and column widths shrink to fit. The container height includes the top and bottom padding. In RTL, items at x=0 start at padding.right.',
  status: 'experimental',
  controls: [
    {
      name: 'padding',
      label: 'Padding shorthand',
      type: 'number',
      default: 20,
      min: 0,
      max: 120,
    },
    side('top', 'Top'),
    side('right', 'Right'),
    side('bottom', 'Bottom'),
    side('left', 'Left'),
    { name: 'gap', label: 'Gap', type: 'number', default: 12, min: 0, max: 40 },
    { name: 'rtl', label: 'Mirror for RTL', type: 'checkbox', default: false },
  ],
  api: [
    {
      kind: 'Option',
      name: 'padding',
      type: 'number | [vertical, horizontal] | [top, right, bottom, left] | Partial<Padding>',
      description:
        'Shorthand applied to all sides, or explicit sides. Invalid values count as 0.',
    },
    {
      kind: 'Option',
      name: 'padding.top / padding.right / padding.bottom / padding.left',
      type: 'number',
      description:
        'Physical sides. In RTL, an item at x=0 starts at padding.right.',
    },
    {
      kind: 'Function',
      name: 'resolveGeometry',
      type: '(options: PaddedGeometryOptions) => PaddedGeometry',
      description:
        'Available width = containerWidth - padding.left - padding.right (never below 0).',
    },
    {
      kind: 'Function',
      name: 'containerHeight',
      type: '(geometry, layout) => number',
      description: 'padding.top + content height + padding.bottom.',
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
    const rtl = Boolean(values.rtl);
    const shorthand = Number(values.padding);
    const pick = (name: string) => {
      const value = Number(values[name]);
      return value < 0 ? shorthand : value;
    };
    const padding = resolvePadding({
      top: pick('top'),
      right: pick('right'),
      bottom: pick('bottom'),
      left: pick('left'),
    });
    const geometry = resolveGeometry({
      containerWidth: 480,
      columns: 6,
      rowHeight: 40,
      gap: Number(values.gap),
      padding,
      rtl,
    });
    const layout = [
      { x: 0, y: 0, w: 2, h: 2 },
      { x: 2, y: 0, w: 4, h: 1 },
      { x: 2, y: 1, w: 2, h: 1 },
      { x: 4, y: 1, w: 2, h: 1 },
    ];
    const height = containerHeight(geometry, layout);

    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Padding metrics');
    status.value = `Available width ${geometry.availableWidth}px, column width ${geometry.columnWidth.toFixed(1)}px, container height ${height}px`;

    const container = doc.createElement('div');
    container.dir = rtl ? 'rtl' : 'ltr';
    container.setAttribute('role', 'group');
    container.setAttribute('aria-label', 'Dashboard container');
    Object.assign(container.style, {
      position: 'relative',
      boxSizing: 'border-box',
      width: `${geometry.containerWidth}px`,
      height: `${height}px`,
      background: '#dbe5fb',
      scrollPadding: `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`,
    });
    layout.forEach((item, index) => {
      const rect = itemBox(geometry, item);
      container.append(
        box(doc, `Item ${index + 1}`, {
          position: 'absolute',
          boxSizing: 'border-box',
          left: `${rect.left}px`,
          top: `${rect.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
          background: '#2f5fc4',
          color: '#fff',
          padding: '4px',
        }),
      );
    });
    target.replaceChildren(status, container);
  },
} satisfies Example;