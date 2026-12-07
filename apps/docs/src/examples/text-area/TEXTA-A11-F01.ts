import type { WarTextArea } from '@warlockcode/warui';
import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A11-F01',
    title: 'Rendering cost and frame budget',
    description:
      'Keeps updates within a documented 16 ms frame budget by batching layout reads/writes, coalescing updates, and yielding non-critical work without delaying announcements.',
    expectedBehavior:
      'Changing data size or simulating a throttled frame updates the live frame meter and records budget telemetry.',
    controls: [
      choice('throttle', 'CPU throttle', 'normal', ['normal', 'slow-30ms']),
      choice('dataSize', 'Data size', 'small', ['small', 'medium', 'large']),
    ],
    render(target, { throttle, dataSize }) {
      const doc = target.ownerDocument;
      const sampleLen =
        dataSize === 'large' ? 12000 : dataSize === 'medium' ? 2000 : 120;
      const text = 'Frame budget sample line.\n'.repeat(
        Math.max(1, Math.floor(sampleLen / 26)),
      );
      const el = textArea(doc, '', [
        ['label', 'Frame-budget editor'],
        ['render-budget', '16'],
        ['auto-grow', true],
        ['value', text],
      ]) as WarTextArea;

      let tick = 1000;
      if (throttle === 'slow-30ms') {
        el.clock = () => {
          tick += 30;
          return tick;
        };
      }

      const meter = readout(doc);
      const refresh = () => {
        const p = el.perf;
        meter.textContent = `budget=${p.renderBudgetMs}ms | last=${p.lastRenderMs}ms | avg=${p.avgRenderMs}ms | reads=${p.layoutReadCount} | batched=${p.batchedUpdates} | overBudget=${p.overBudgetCount}`;
      };

      const bar = actions(doc, [
        {
          label: 'Trigger update',
          onClick: () => {
            el.value = `${el.value}\n+ update`;
            void el.updateComplete.then(refresh);
          },
        },
      ]);

      target.append(stack(doc, el, bar, meter));
      void el.updateComplete.then(refresh);
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Frame-budget editor'],
      ['render-budget', '16'],
      ['auto-grow', true],
    ]),
);
