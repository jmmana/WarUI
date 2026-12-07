import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownNearestTheme } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A06-F11',
    title: 'Scoped theming and inheritance',
    description:
      'The nearest ancestor with data-war-theme wins; nothing global changes.',
    expectedBehavior: 'The reported theme is the nearest one.',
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
      out.textContent = String(countdownNearestTheme(el));
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
