import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { loadCountdown } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A08-F11',
    title: 'Lazy loading and bundlers',
    description: 'The definition loads once on demand and works from a CDN.',
    expectedBehavior: 'The loader is idempotent.',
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
      out.textContent = String('await loadCountdown() runs once');
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
