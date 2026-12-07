import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownFormatNumber } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A07-F03',
    title: 'Locale number formatting',
    description:
      'Numbers follow the locale; unknown locales fall back to English.',
    expectedBehavior: 'The value is formatted for the locale.',
    controls: [
      { name: 'locale', label: 'Locale', type: 'text', default: 'de' },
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
        countdownFormatNumber(1234567.89, String(v.locale)),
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
