import type { Example } from '../../lib/examples.js';
import { renderDashboard } from '../../lib/dashboard-demo.js';

const source = `import { resolveDashboardLayout } from '@warlockcode/warui-core';

const layout = resolveDashboardLayout({
  columns: 12,
  rowHeight: 80,
  gap: 16,
  containerWidth: 960,
  items: [{ id: 'a', x: 0, y: 0, w: 2, h: 2 }],
});
// columnWidth = (960 - 16 * 11) / 12
// item width  = w * columnWidth + (w - 1) * gap
// item height = h * rowHeight + (h - 1) * gap`;

const presets: Readonly<Record<string, number>> = { sm: 8, md: 16, lg: 24 };

export default {
  featureId: 'DASH-A01-F02',
  title: 'Dashboard grid: uniform cell spacing',
  description:
    'A single gap inserts equal space between adjacent items horizontally and vertically, subtracted before column widths are computed.',
  expectedBehavior:
    'Items spanning multiple columns include the gaps they span: w=2 is two column widths plus one gap. Outer edges have no gap.',
  status: 'experimental',
  controls: [
    { name: 'gap', label: 'Gap (px)', type: 'number', default: 16, min: 0, max: 48 },
    {
      name: 'preset',
      label: 'Spacing token (overrides the slider)',
      type: 'select',
      default: 'none',
      options: [
        { value: 'none', label: 'none' },
        { value: 'sm', label: 'sm (8)' },
        { value: 'md', label: 'md (16)' },
        { value: 'lg', label: 'lg (24)' },
      ],
    },
  ],
  api: [
    {
      kind: 'Option',
      name: 'gap',
      description: 'Uniform spacing in pixels. Negative values are treated as 0; fractions are rounded. If the gap leaves less than 1px per column, column width is clamped to 1px with a warning.',
      type: 'number',
    },
    {
      kind: 'Formula',
      name: 'columnWidth',
      description: '(containerWidth - gap * (columns - 1)) / columns',
    },
    {
      kind: 'Formula',
      name: 'item size',
      description: 'width = w * columnWidth + (w - 1) * gap; height = h * rowHeight + (h - 1) * gap. Edges are rounded to whole pixels so no seams appear.',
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
    const preset = presets[String(values.preset)];
    renderDashboard(target, {
      columns: 12,
      rowHeight: 80,
      gap: preset ?? Number(values.gap),
      items: [
        { id: 'A', x: 0, y: 0, w: 4, h: 2 },
        { id: 'B', x: 4, y: 0, w: 4, h: 1 },
        { id: 'C', x: 8, y: 0, w: 4, h: 2 },
        { id: 'D', x: 4, y: 1, w: 2, h: 1 },
        { id: 'E', x: 6, y: 1, w: 2, h: 1 },
        { id: 'F', x: 0, y: 2, w: 12, h: 1 },
      ],
    });
  },
} satisfies Example;