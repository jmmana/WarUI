import type { WarChip } from '@warlockcode/warui';
import {
  chip,
  chipExample,
  chipSource,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F01',
    title: 'Rendering cost and frame budget',
    description:
      'Every render is timed against render-budget (16 ms by default — one 60 Hz frame). Synchronous updates batch into a single render and hot-path renders perform zero layout reads.',
    expectedBehavior:
      'Frame time stays within the documented budget as updates increase, and layoutReads remains 0.',
    controls: [
      {
        name: 'updates',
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
    async render(target, { updates, budget }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Metrics'],
        ['count', '0'],
        ['render-budget', String(budget)],
      ]) as WarChip;
      const meter = readout(doc, 'Measuring…');
      target.append(row(doc, el), meter);
      await el.updateComplete;
      const count = Math.max(1, Math.min(500, Number(updates) || 1));
      for (let i = 1; i <= count; i += 1) {
        el.count = i;
        await el.updateComplete;
      }
      const p = el.perf;
      meter.textContent = `renders: ${p.renders} · last: ${p.lastMs.toFixed(2)} ms · max: ${p.maxMs.toFixed(2)} ms · avg: ${p.averageMs.toFixed(2)} ms · budget: ${p.budgetMs} ms · overBudget: ${p.overBudget} · layoutReads: ${p.layoutReads}`;
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Metrics'],
      ['count', '0'],
      ['render-budget', '16'],
    ]),
);
