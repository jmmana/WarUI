import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  choice,
  preformatted,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A11-F01',
    title: 'Rendering cost and frame budget',
    description:
      'Keeps WarSlider within a documented 16ms frame budget during updates and drag interaction by coalescing updates, caching layout bounds, and yielding to input.',
    expectedBehavior:
      'Rapid updates batch into a single render cycle and frame time stays within the configured budget.',
    controls: [
      choice('budget', 'Frame budget (ms)', '16', ['16', '8', '4']),
      choice('dataSize', 'Data points', '100', ['100', '2000', '10000']),
    ],
    render(target, { budget, dataSize }) {
      const doc = target.ownerDocument;
      const budgetMs = Number(budget) || 16;
      const count = Number(dataSize) || 100;
      const el = slider(doc, '', [
        ['label', 'Frame-budgeted equalizer'],
        ['min', '0'],
        ['max', '100'],
        ['value', '45'],
        ['perf', true],
        ['render-budget', String(budgetMs)],
        ['show-value', true],
      ]) as WarSlider;
      el.histogram = Array.from({ length: count }, (_, i) => ((i * 17) % 90) + 10);

      const out = readout(doc);
      const metricsPre = preformatted(doc);
      const updateMetrics = () => {
        const m = el.getPerfMetrics();
        out.textContent = `lastRender=${m.lastRenderMs.toFixed(2)}ms / budget=${m.budgetMs}ms (${m.withinBudget ? 'within budget' : 'over budget'})`;
        metricsPre.textContent = JSON.stringify(m, null, 2);
      };

      const burstBtn = actionButton(doc, 'Burst 25 rapid updates', () => {
        for (let i = 0; i < 25; i += 1) {
          el.value = (i * 4) % 100;
        }
        void el.updateComplete.then(updateMetrics);
      });

      el.addEventListener('war-slider-input', () => {
        void el.updateComplete.then(updateMetrics);
      });
      void el.updateComplete.then(updateMetrics);

      target.append(stack(doc, el, row(doc, burstBtn), out, metricsPre));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Frame-budgeted equalizer'],
      ['min', '0'],
      ['max', '100'],
      ['value', '45'],
      ['perf', true],
      ['render-budget', String(frame.budget)],
      ['show-value', true],
    ]),
);
