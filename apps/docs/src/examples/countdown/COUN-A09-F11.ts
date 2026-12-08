import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A09-F11',
    title: 'Deterministic output and fake time',
    description: 'With the now property the output is deterministic.',
    expectedBehavior: 'The output is the same on every run.',
    controls: [
      { name: 'label', label: 'Label', type: 'text', default: 'Fixed time' },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const el = countdown(doc, '', [
        ['duration', '90s'],
        ['now', '0'],
        ['label', String(v.label)],
        ['autostart', true],
      ]) as HTMLElement & { describe(): string };
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.textContent = String(el.describe());
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
