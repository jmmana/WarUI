import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import { countdownPalette } from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A06-F08',
    title: 'Colour scales and categorical palettes',
    description:
      'Sequential, categorical and colour-blind-safe palettes are generated at run time.',
    expectedBehavior: 'The chosen palette has the requested number of entries.',
    controls: [
      {
        name: 'name',
        label: 'Palette',
        type: 'text',
        default: 'colour-blind-safe',
      },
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
        countdownPalette(String(v.name) as 'categorical', 5).join(' | '),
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
