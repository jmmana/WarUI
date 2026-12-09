import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownExportTokens } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A06-F12',
    title: 'Token export and strict style policies',
    description:
      'Tokens export as a stylesheet adopted without inline styles, so strict CSP works.',
    expectedBehavior: 'The exported rule is shown.',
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
        countdownExportTokens(
          { '--war-countdown-gap': '1rem' },
          'war-countdown',
        ),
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
