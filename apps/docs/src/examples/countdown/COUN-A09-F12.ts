import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { COUNTDOWN_REFERENCE_STATES } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A09-F12',
    title: 'Visual regression and diagnostics',
    description:
      'Reference states are listed and diagnostics stay local and off by default.',
    expectedBehavior: 'The reference states are listed.',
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
      out.textContent = String(COUNTDOWN_REFERENCE_STATES.join(', '));
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
