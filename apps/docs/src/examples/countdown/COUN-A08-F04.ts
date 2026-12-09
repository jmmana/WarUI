import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownBindValue } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A08-F04',
    title: 'Vue integration',
    description: 'Props, v-model and slots map directly without update loops.',
    expectedBehavior: 'Identical pushes cause no extra update.',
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
          const b = countdownBindValue(
            () => 5,
            () => {
              n += 1;
            },
            () => undefined,
          );
          b.push(5);
          return 'sets: ' + n;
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
