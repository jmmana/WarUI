import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownPseudoLocalise } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A07-F11',
    title: 'Pseudo-locale and layout testing',
    description:
      'A pseudo-locale expands and accents text so layout problems appear.',
    expectedBehavior: 'The pseudo text is longer than the source.',
    controls: [
      { name: 'text', label: 'Text', type: 'text', default: 'Offer ends in' },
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
      out.textContent = String(countdownPseudoLocalise(String(v.text)));
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
