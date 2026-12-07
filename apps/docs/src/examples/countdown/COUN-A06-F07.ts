import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownBrandTheme } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A06-F07',
    title: 'Brand theming kit',
    description:
      'A theme is generated from a hue and chroma and the text contrast is checked.',
    expectedBehavior: 'Plain tokens are listed with the accessibility verdict.',
    controls: [
      { name: 'hue', label: 'Hue (0-360)', type: 'text', default: '250' },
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
        JSON.stringify(countdownBrandTheme(Number(v.hue))),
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
