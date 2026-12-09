import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownApplyProps } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A08-F01',
    title: 'Plain JavaScript usage',
    description:
      'The element works without a build and attributes mirror properties.',
    expectedBehavior: 'Setting a property updates the attribute.',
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
          countdownApplyProps(el, { label: String(v.label) });
          return el.getAttribute('label') ?? '';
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
