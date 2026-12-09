import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownScaleFor } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A06-F04',
    title: 'Density and size scales',
    description:
      'Density sets spacing and size sets type, independently, and touch targets never shrink below 24px.',
    expectedBehavior: 'Gap and font size change on their own.',
    controls: [
      { name: 'density', label: 'Density', type: 'text', default: 'compact' },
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
        JSON.stringify(countdownScaleFor(String(v.density) as 'compact', 'md')),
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
