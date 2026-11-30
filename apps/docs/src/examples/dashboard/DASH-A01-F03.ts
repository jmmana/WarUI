import {
  createDashboardLayout,
  type DashboardItem,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { dashboardView, slider, toggle } from '../../lib/dashboard-demo.js';

const items: DashboardItem[] = Array.from({ length: 10 }, (_, index) => ({
  id: `s${index + 1}`,
  x: (index % 6) * 2,
  y: Math.floor(index / 6),
  w: 2,
  h: 1,
}));

const source = `import { createDashboardLayout } from '@warlockcode/warui-core';

// gapX and gapY take precedence over gap. Without them, gap applies to both axes.
const layout = createDashboardLayout({
  gapX: 24,
  gapY: 4,
  rowHeight: 40,
  items: [{ id: 's1', x: 0, y: 0, w: 2, h: 1 }],
});
`;

export default {
  featureId: 'DASH-A01-F03',
  title: 'Independent horizontal and vertical gutters',
  description:
    'Set gapX and gapY separately to combine tight row spacing with wider column gutters, or the reverse.',
  expectedBehavior:
    'Horizontal and vertical spacing update independently. Enabling the link toggle mirrors gapX into gapY.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Field',
      name: 'gapX',
      description:
        'Column gutter in pixels. Takes precedence over gap and is the only gap used in width formulas.',
      type: 'number',
    },
    {
      kind: 'Field',
      name: 'gapY',
      description:
        'Row gutter in pixels. Takes precedence over gap and is the only gap used in height formulas.',
      type: 'number',
    },
    {
      kind: 'Field',
      name: 'gap',
      description: 'Fallback for any axis without its own gutter.',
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
  render(target) {
    const doc = target.ownerDocument;
    const model = createDashboardLayout({
      gapX: 24,
      gapY: 4,
      rowHeight: 40,
      items,
    });
    const view = dashboardView(doc, model, 'Status dashboard');
    let linked = false;
    const gapX = slider(doc, 'Gap X', 0, 48, 24, (value) => {
      if (linked) {
        gapY.set(value);
        model.update({ gapX: value, gapY: value });
      } else {
        model.update({ gapX: value });
      }
    });
    const gapY = slider(doc, 'Gap Y', 0, 48, 4, (value) =>
      model.update({ gapY: value }),
    );
    const link = toggle(doc, 'Link gutters', false, (checked) => {
      linked = checked;
      gapY.input.disabled = checked;
      if (checked) {
        const value = gapX.input.valueAsNumber;
        gapY.set(value);
        model.update({ gapX: value, gapY: value });
      }
    });
    target.append(gapX.element, gapY.element, link.element, view.container);
    view.paint();
  },
} satisfies Example;