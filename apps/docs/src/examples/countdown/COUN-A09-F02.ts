import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownSummarise } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A09-F02',
    title: 'Large data sets',
    description: 'Long target lists are summarised with a hidden count.',
    expectedBehavior: 'Only the first entries show.',
    controls: [
      { name: 'size', label: 'Targets', type: 'text', default: '1000' },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const el = countdown(doc, '', [
        ['duration', '10m'],
        ['autostart', true],
      ]) as HTMLElement & { describe(): string };
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.textContent = String(
        (() => {
          const r = countdownSummarise(
            Array.from({ length: Number(v.size) }, (_, i) => i),
            50,
          );
          return r.shown.length + ' shown, ' + r.hidden + ' hidden';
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
