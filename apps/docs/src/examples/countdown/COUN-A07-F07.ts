import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownPluralMessage } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A07-F07',
    title: 'Plural-aware messages',
    description:
      'Plural categories pick the right template with an "other" fallback.',
    expectedBehavior: 'The message agrees with the count.',
    controls: [{ name: 'count', label: 'Count', type: 'text', default: '3' }],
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
        countdownPluralMessage(
          { one: '{count} day left', other: '{count} days left' },
          Number(v.count),
          'en',
        ),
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
