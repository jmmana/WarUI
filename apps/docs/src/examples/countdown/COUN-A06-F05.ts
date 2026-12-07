import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { COUNTDOWN_PARTS } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A06-F05',
    title: 'Exposed parts',
    description:
      'Every rendered piece carries a documented part name for ::part() styling.',
    expectedBehavior: 'The list shows the documented parts.',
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
      out.textContent = String(COUNTDOWN_PARTS.join(', '));
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
