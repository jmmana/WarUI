import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A06-F09',
    title: 'Typography and number styling',
    description:
      'Fonts are tokens and tabular figures keep digits from shifting.',
    expectedBehavior: 'The countdown uses tabular figures when enabled.',
    controls: [
      {
        name: 'tabular',
        label: 'Tabular figures',
        type: 'checkbox',
        default: true,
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
      out.textContent = String(v.tabular ? 'tabular-nums' : 'normal');
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
