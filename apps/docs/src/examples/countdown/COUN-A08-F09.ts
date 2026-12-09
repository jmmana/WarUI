import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownAdapterRegistry } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A08-F09',
    title: 'Data adapters',
    description:
      'Adapters convert ms, seconds, dates and ISO strings both ways, and custom ones can be registered.',
    expectedBehavior: 'The registry lists the adapters.',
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
      out.textContent = String(countdownAdapterRegistry().names().join(', '));
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
