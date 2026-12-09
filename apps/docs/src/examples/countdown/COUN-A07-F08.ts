import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownDirectionOf } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A07-F08',
    title: 'Locale switching at run time',
    description:
      'Changing the locale keeps state and updates texts and direction.',
    expectedBehavior: 'Direction and text change; the countdown keeps running.',
    controls: [
      { name: 'locale', label: 'Locale', type: 'text', default: 'he' },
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
        countdownDirectionOf(String(v.locale)) + ' ' + el.describe(),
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
