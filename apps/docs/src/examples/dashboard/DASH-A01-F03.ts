import type { Example } from '../../lib/examples.js';
import { renderDashboard } from '../../lib/dashboard-demo.js';

const source = `import { resolveDashboardLayout } from '@warlockcode/warui-core';

// gapX and gapY each take precedence over gap.
const layout = resolveDashboardLayout({
  columns: 12,
  rowHeight: 40,
  gapX: 24,
  gapY: 4,
  containerWidth: 960,
  items: [{ id: 'a', x: 0, y: 0, w: 3, h: 1 }],
});
// widths use gapX only; heights and row offsets use gapY only`;

export default {
  featureId: 'DASH-A01-F03',
  title: 'Dashboard grid: independent horizontal and vertical gutters',
  description:
    'gapX and gapY override the uniform gap per axis, for dense vertical stacking with wide horizontal spacing or the reverse.',
  expectedBehavior:
    'Horizontal and vertical spacing update independently. Enabling the link toggle mirrors gapX into gapY.',
  status: 'experimental',
  controls: [
    { name: 'gapX', label: 'Column gutter gapX (px)', type: 'number', default: 24, min: 0, max: 48 },
    { name: 'gapY', label: 'Row gutter gapY (px)', type: 'number', default: 4, min: 0, max: 48 },
    { name: 'link', label: 'Link gutters (gapY follows gapX)', type: 'checkbox', default: false },
  ],
  api: [
    {
      kind: 'Option',
      name: 'gapX',
      description: 'Column gutter. Takes precedence over gap and is the only gap used in width formulas.',
      type: 'number',
    },
    {
      kind: 'Option',
      name: 'gapY',
      description: 'Row gutter. Takes precedence over gap and is the only gap used in height formulas.',
      type: 'number',
    },
    {
      kind: 'Option',
      name: 'gap',
      description: 'Fallback for both axes when gapX or gapY is not provided.',
      type: 'number',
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
    const gapX = Number(values.gapX);
    renderDashboard(target, {
      columns: 12,
      rowHeight: 40,
      gapX,
      gapY: values.link ? gapX : Number(values.gapY),
      items: Array.from({ length: 10 }, (_, index) => ({
        id: `S${index + 1}`,
        x: (index % 4) * 3,
        y: Math.floor(index / 4),
        w: 3,
        h: 1,
      })),
    });
  },
} satisfies Example;