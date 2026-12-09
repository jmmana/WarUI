import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownValueState } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A09-F08',
    title: 'Empty, loading and invalid data states',
    description: 'Missing, loading and invalid values each have a state.',
    expectedBehavior: 'The state follows the input.',
    controls: [
      { name: 'input', label: 'Input', type: 'text', default: 'not a date' },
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
      out.textContent = String(countdownValueState(String(v.input)));
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
