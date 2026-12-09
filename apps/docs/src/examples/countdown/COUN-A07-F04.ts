import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownFormatDate } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A07-F04',
    title: 'Dates, times and calendars',
    description: 'Dates follow the locale and the time zone is configurable.',
    expectedBehavior: 'The target date appears in the chosen zone.',
    controls: [
      { name: 'zone', label: 'Time zone', type: 'text', default: 'UTC' },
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
        countdownFormatDate(Date.UTC(2026, 11, 31, 23, 0), 'en', {
          timeZone: String(v.zone),
        }),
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
