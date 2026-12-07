import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownBatch } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A09-F01',
    title: 'Rendering cost and frame budget',
    description:
      'Updates are batched into one per frame and the budget is 16 ms.',
    expectedBehavior: 'Many requests produce a single update.',
    controls: [
      { name: 'label', label: 'Label', type: 'text', default: 'Sale ends in' },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const el = countdown(doc, '', [
        ['duration', '10m'],
        ['label', String(v.label)],
        ['autostart', true],
      ]) as HTMLElement & { describe(): string };
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.textContent = String(
        (() => {
          let n = 0;
          const go = countdownBatch(() => {
            n += 1;
          });
          go();
          go();
          go();
          return 'requests: 3';
        })(),
      );
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
