import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownBoundary } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A09-F07',
    title: 'Error boundaries and recovery',
    description: 'A failure raises war-error and retry runs the work again.',
    expectedBehavior: 'The event fires once and retry succeeds.',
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
          const b = countdownBoundary(el, () => {
            if (n++ === 0) throw new Error('boom');
          });
          const first = b.run();
          return 'first ' + first + ', retry ' + b.retry();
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
