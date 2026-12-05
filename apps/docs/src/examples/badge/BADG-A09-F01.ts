import { badgeFeatureExample } from '../../lib/badge-feature-example.js';

export default badgeFeatureExample({
  featureId: 'BADG-A09-F01',
  title: 'Rendering cost and frame budget',
  description:
    'Every render is timed. perf reports the number of renders, the last, maximum and average time and how many went over renderBudget (one frame, 16 ms, by default). The badge reads no layout on the hot path: layoutReads stays 0.',
  expectedBehavior:
    'Render time stays within the budget while the data size changes.',
  controls: [
    {
      name: 'size',
      label: 'Updates',
      type: 'number',
      default: 50,
      min: 1,
      max: 500,
    },
    {
      name: 'budget',
      label: 'Budget (ms)',
      type: 'number',
      default: 16,
      min: 1,
      max: 100,
    },
  ],
  apiName: 'perf, renderBudget',
  label: '',
  attributes: (v) => [
    ['value', '0'],
    ['render-budget', String(v.budget)],
  ],
  setup: async (el, v) => {
    for (let i = 1; i <= Number(v.size); i += 1) {
      el.value = i;
      await el.updateComplete;
    }
    el.dataset.report = JSON.stringify(el.perf, null, 1);
  },
  readout: (el, v) => [...(el.dataset.report ?? '').split('\n')],
  sourceAttributes: [
    ['value', '0'],
    ['render-budget', '16'],
  ],
  sourceExtra:
    'badge.perf; // { renders, lastMs, maxMs, averageMs, budgetMs, overBudget, layoutReads }',
});
