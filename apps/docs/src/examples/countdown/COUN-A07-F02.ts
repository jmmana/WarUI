import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A07-F02',
    title: 'Translatable strings',
    description:
      'Built-in texts are translated and fall back to the language, then English.',
    expectedBehavior: 'The countdown speaks the chosen language.',
    controls: [
      { name: 'locale', label: 'Language', type: 'text', default: 'es' },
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
