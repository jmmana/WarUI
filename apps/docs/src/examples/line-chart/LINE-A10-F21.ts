import { lineChartExample } from '../../lib/line-chart-example.js';
import { input, select, toggle } from '../../lib/line-chart-controls.js';
import type { WarLineChart } from '@warlockcode/warui';

export default lineChartExample({
  featureId: 'LINE-A10-F21',
  title: 'Scroll-safe wheel gating',
  description:
    'Two charts in an article that scrolls. The wheel moves the article until a modifier, a click or the focus lets it zoom.',
  expectedBehavior:
    'A plain wheel scrolls and shows the hint; Ctrl and the wheel zoom. After a click, the wheel zooms until the pointer leaves.',
  code: "  zoom: { wheel: { activation: 'modifier' } },",
  props: {
    zoom: { wheel: { activation: 'modifier' } },
    setup: (chart, target) => {
      const doc = target.ownerDocument;
      const article = doc.createElement('article');
      article.style.cssText =
        'height:360px;overflow:auto;border:1px dashed var(--war-color-border);padding:0.5rem';
      article.tabIndex = 0;
      article.setAttribute('aria-label', 'Article with two charts');
      const text = () => {
        const node = doc.createElement('p');
        node.textContent =
          'Scroll on. The charts below leave the wheel to the article until you ask them for it.';
        return node;
      };
      const second = doc.createElement('war-line-chart') as WarLineChart;
      Object.assign(second, {
        data: chart.data,
        categoryKey: chart.categoryKey,
        series: chart.series,
        label: 'The same sales again',
        zoom: chart.zoom,
      });
      second.style.width = '100%';
      chart.replaceWith(article);
      article.append(text(), chart, text(), second, text(), text());
      let activation: 'always' | 'modifier' | 'after-click' | 'after-focus' =
        'modifier';
      let hint = true;
      let hintText = '';
      const apply = () => {
        for (const node of [chart, second])
          node.zoom = {
            wheel: {
              activation,
              hint,
              ...(hintText && { hintText }),
            },
          };
      };
      select(
        target,
        'activation',
        ['modifier', 'always', 'after-click', 'after-focus'],
        (value) => {
          activation = value as typeof activation;
          apply();
        },
      );
      toggle(target, 'show hint', true, (isOn) => {
        hint = isOn;
        apply();
      });
      input(target, 'hint text', { type: 'text', value: '' }, (node) => {
        hintText = node.value;
        apply();
      });
    },
  },
});
