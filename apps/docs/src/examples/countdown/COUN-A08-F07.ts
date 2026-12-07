import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownStaticMarkup } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A08-F07',
    title: 'Server-side rendering and hydration',
    description:
      'The server renders a static, escaped view that hydrates without a mismatch.',
    expectedBehavior: 'The static markup is readable without scripts.',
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
        countdownStaticMarkup(3_725_000, String(v.label)),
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
