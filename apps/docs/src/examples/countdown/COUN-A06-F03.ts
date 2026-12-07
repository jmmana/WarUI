import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';
import {
  countdownContrastRatio,
  countdownMeetsContrast,
} from '@warlockcode/warui';

export default countdownExample(
  {
    featureId: 'COUN-A06-F03',
    title: 'High-contrast theme',
    description:
      'Contrast ratios are computed with the WCAG formula; the enhanced level needs 7:1.',
    expectedBehavior:
      'Ratio and pass/fail are reported for the chosen grey level.',
    controls: [
      {
        name: 'grey',
        label: 'Grey level (0-255)',
        type: 'text',
        default: '90',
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
        (() => {
          const g = Number(v.grey);
          const a = [g, g, g] as const;
          const b = [255, 255, 255] as const;
          return (
            countdownContrastRatio(a, b).toFixed(2) +
            ':1, AAA ' +
            countdownMeetsContrast(a, b, 'AAA')
          );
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
