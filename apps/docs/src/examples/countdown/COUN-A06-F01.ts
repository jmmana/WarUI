import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { COUNTDOWN_TOKENS } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A06-F01',
    title: 'Design tokens',
    description:
      'Every visual reads a public --war-countdown-* custom property that cascades from any ancestor.',
    expectedBehavior:
      'Setting a token on an ancestor restyles the countdown; defaults need nothing.',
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
      out.textContent = String(COUNTDOWN_TOKENS.join(', '));
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
