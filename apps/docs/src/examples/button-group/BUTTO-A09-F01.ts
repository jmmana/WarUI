import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F01',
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
      const group = groupOf(
        doc,
        ['Left', 'Center', 'Right'],
        [
          ['label', 'Alignment'],
          ['mode', 'single'],
          ['value', 'Left'],
          ['render-budget', String(budget)],
        ],
      ) as WarButtonGroup;
      const meter = doc.createElement('output');
      meter.style.display = 'block';
      meter.style.marginBlockStart = '0.5rem';
      meter.textContent = 'Measuring…';
      target.append(group, meter);
      await group.updateComplete;
      const options = ['Left', 'Center', 'Right'];
      const count = Math.max(1, Math.min(300, Number(updates) || 1));
      for (let i = 1; i <= count; i += 1) {
        group.value = options[i % options.length];
        await group.updateComplete;
      }
      const p = group.perf;
      meter.textContent = `renders: ${p.renders} · last: ${p.lastMs.toFixed(2)} ms · max: ${p.maxMs.toFixed(2)} ms · avg: ${p.averageMs.toFixed(2)} ms · budget: ${p.budgetMs} ms · overBudget: ${p.overBudget} · layoutReads: ${p.layoutReads}`;
    },
  },
  (frame) =>
    groupSource(
      frame,
      ['Left', 'Center', 'Right'],
      [
        ['label', 'Alignment'],
        ['mode', 'single'],
        ['value', 'Left'],
        ['render-budget', '16'],
      ],
    ),
);
