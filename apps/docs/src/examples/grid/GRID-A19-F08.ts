import { createRowHeights, type RowDensity } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const heights = createRowHeights({
  rows,
  rowHeight: 36,
  getRowHeight: (row) => (row.featured ? 72 : undefined),
});
heights.getTotalHeight();`;

export default {
  featureId: 'GRID-A19-F08',
  title: 'Fixed and per-row row heights',
  description:
    'A global row height with a per-row callback that gives featured rows more room.',
  expectedBehavior:
    'Changing density rescales all rows. Featured rows stay taller when the callback is on. The scroll size reflects the total height.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createRowHeights',
      description: 'Resolves fixed and per-row heights.',
    },
    {
      kind: 'Property',
      name: 'getRowHeight',
      description: 'Per-row height callback.',
    },
    { kind: 'Property', name: 'density', description: 'Density preset.' },
    {
      kind: 'Property',
      name: 'onRowHeightChange',
      description: 'Fires for rows whose height changed.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target) {
    target.replaceChildren();
    const doc = target.ownerDocument;
    const rows = Array.from({ length: 200 }, (_, i) => ({
      id: i + 1,
      name: `Product ${i + 1}`,
      featured: i % 5 === 0,
    }));
    const featured = (row: { featured: boolean }) =>
      row.featured ? 72 : undefined;
    const settings = doc.createElement('div');
    const field = (id: string, text: string, input: HTMLElement) => {
      const label = doc.createElement('label');
      label.htmlFor = id;
      label.textContent = text;
      input.id = id;
      const wrap = doc.createElement('div');
      wrap.append(label, ' ', input);
      settings.append(wrap);
    };
    const density = doc.createElement('select');
    for (const [value, text] of [
      ['custom', 'Use row height slider'],
      ['compact', 'Compact (28px)'],
      ['standard', 'Standard (36px)'],
      ['comfortable', 'Comfortable (44px)'],
    ] as const) {
      const option = doc.createElement('option');
      option.value = value;
      option.textContent = text;
      density.append(option);
    }
    const slider = doc.createElement('input');
    slider.type = 'range';
    slider.min = '20';
    slider.max = '80';
    slider.value = '36';
    const callback = doc.createElement('input');
    callback.type = 'checkbox';
    callback.checked = true;
    field('grid-a19-f08-density', 'Row density', density);
    field('grid-a19-f08-height', 'Global row height (px)', slider);
    field('grid-a19-f08-callback', 'Use getRowHeight callback', callback);
    const heights = createRowHeights({
      rows,
      rowHeight: 36,
      viewportHeight: 360,
      getRowHeight: featured,
      onWarning: () => undefined,
    });
    const status = doc.createElement('p');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-label', 'Row heights');
    status.textContent = `Total height: ${heights.getTotalHeight()} px`;
    const viewport = doc.createElement('div');
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-label', 'Product catalogue');
    viewport.tabIndex = 0;
    viewport.style.cssText =
      'height:360px;overflow:auto;position:relative;border:1px solid currentColor';
    const inner = doc.createElement('div');
    inner.setAttribute('role', 'list');
    inner.style.cssText = `position:relative;height:${heights.getTotalHeight()}px`;
    viewport.append(inner);
    const paint = () => {
      const { start, end } = heights.getVisibleRange(3);
      inner.replaceChildren();
      for (let i = start; i < end; i++) {
        const row = rows[i];
        if (!row) continue;
        const item = doc.createElement('div');
        item.setAttribute('role', 'listitem');
        item.dataset.height = String(heights.getRowHeight(i));
        item.style.cssText = `position:absolute;left:0;right:0;box-sizing:border-box;top:${heights.getRowOffset(i)}px;height:${heights.getRowHeight(i)}px`;
        item.textContent = row.featured ? `${row.name} (featured)` : row.name;
        inner.append(item);
      }
    };
    viewport.addEventListener('scroll', () => {
      heights.setScrollTop(viewport.scrollTop);
      paint();
    });
    const update = () => {
      status.textContent = `Total height: ${heights.getTotalHeight()} px`;
      inner.style.height = `${heights.getTotalHeight()}px`;
      viewport.scrollTop = heights.getScrollTop();
      paint();
    };
    density.addEventListener('change', () => {
      if (density.value === 'custom') {
        heights.setRowHeight(Number(slider.value));
      } else {
        heights.setDensity(density.value as RowDensity);
        heights.setRowHeight(undefined);
      }
      update();
    });
    slider.addEventListener('input', () => {
      if (density.value === 'custom')
        heights.setRowHeight(Number(slider.value));
      update();
    });
    callback.addEventListener('change', () => {
      heights.setGetRowHeight(callback.checked ? featured : undefined);
      update();
    });
    paint();
    target.append(settings, status, viewport);
  },
} satisfies Example;
