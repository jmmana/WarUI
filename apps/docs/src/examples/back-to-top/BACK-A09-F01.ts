import type { WarBackToTop } from '@warlockcode/warui';
import {
  backToTop,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F01',
    title: 'Rendering cost and frame budget',
    description:
      'Every render is timed against render-budget (16 ms by default — one 60 Hz frame). Synchronous updates batch into a single render and hot-path renders avoid layout thrashing.',
    expectedBehavior:
      'Frame time stays within the documented budget as updates increase, and layoutReads remains 0.',
    controls: [
      {
        name: 'updates',
        label: 'Updates',
        type: 'number',
        default: 40,
        min: 1,
        max: 300,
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
    async render(target, { updates, budget }) {
      const doc = target.ownerDocument;
      const el = backToTop(doc, '', [
        ['mode', 'inline'],
        ['visible', 'true'],
        ['show-label', ''],
        ['label', 'Back to top'],
        ['render-budget', String(budget)],
      ]) as WarBackToTop;
      const meter = doc.createElement('p');
      meter.setAttribute('role', 'status');
      meter.textContent = 'Measuring…';
      target.append(el, meter);
      await el.updateComplete;
      const count = Math.max(1, Math.min(300, Number(updates) || 1));
      for (let i = 1; i <= count; i += 1) {
        el.badge = i;
        await el.updateComplete;
      }
      const p = el.perf;
      meter.textContent = `renders: ${p.renders} · last: ${p.lastMs.toFixed(2)} ms · max: ${p.maxMs.toFixed(2)} ms · avg: ${p.averageMs.toFixed(2)} ms · budget: ${p.budgetMs} ms · overBudget: ${p.overBudget} · layoutReads: ${p.layoutReads}`;
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
      ['render-budget', '16'],
    ]),
);
