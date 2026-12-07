import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { COUNTDOWN_SLOTS } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A06-F10',
    title: 'Custom templates and slots',
    description:
      'Slots cover the action and finished areas while defaults remain.',
    expectedBehavior:
      'Slotted content appears; removing it restores the default.',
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
      out.textContent = String(COUNTDOWN_SLOTS.join(', '));
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
