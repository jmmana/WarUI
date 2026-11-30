import {
  createDashboardLayout,
  type DashboardItem,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { dashboardView, slider } from '../../lib/dashboard-demo.js';

const items: DashboardItem[] = [
  { id: 'a', x: 0, y: 0, w: 4, h: 2 },
  { id: 'b', x: 4, y: 0, w: 4, h: 2 },
  { id: 'c', x: 8, y: 0, w: 4, h: 2 },
  { id: 'd', x: 0, y: 2, w: 2, h: 1 },
  { id: 'e', x: 2, y: 2, w: 6, h: 1 },
  { id: 'f', x: 8, y: 2, w: 4, h: 1 },
];

const source = `import { createDashboardLayout } from '@warlockcode/warui-core';

const layout = createDashboardLayout({
  gap: 16,
  rowHeight: 80,
  items: [{ id: 'a', x: 0, y: 0, w: 2, h: 2 }],
});
// columnWidth = (1200 - 16 x 11) / 12
// item width  = w x columnWidth + (w - 1) x gap
const { columnWidth, items } = layout.resolve(1200);
`;

export default {
  featureId: 'DASH-A01-F02',
  title: 'Uniform cell spacing (gap)',
  description:
    'A single gap value adds equal space between items in both directions. The gap is removed from the available width before column widths are computed.',
  expectedBehavior:
    'Items spanning several columns include the gaps they span: an item with w=2 is two column widths plus one gap wide. Outer edges have no gap. Gap 0 gives edge-to-edge items without seams.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'gap',
      description:
        'Gap in pixels between items. Defaults to 0. Negative values are treated as 0 and fractions are rounded.',
      type: 'number',
    },
    {
      kind: 'Method',
      name: 'resolve',
      description:
        'Column width = (containerWidth - gap x (columns - 1)) / columns, with a 1px minimum and a warning.',
      type: '(containerWidth: number) => ResolvedDashboardLayout',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const model = createDashboardLayout({ gap: 16, rowHeight: 80, items });
    const view = dashboardView(doc, model, 'Spaced dashboard');
    const gap = slider(doc, 'Gap', 0, 48, 16, (value) =>
      model.update({ gap: value }),
    );
    const preset = doc.createElement('select');
    const tokens: [string, number][] = [
      ['none', 0],
      ['sm', 8],
      ['md', 16],
      ['lg', 24],
    ];
    for (const [name, value] of tokens) {
      preset.add(new Option(`${name} (${value}px)`, String(value)));
    }
    preset.value = '16';
    preset.addEventListener('change', () => {
      const value = Number(preset.value);
      gap.set(value);
      model.update({ gap: value });
    });
    const presetLabel = doc.createElement('label');
    presetLabel.append('Spacing token ', preset);
    target.append(gap.element, presetLabel, view.container);
    view.paint();
  },
} satisfies Example;