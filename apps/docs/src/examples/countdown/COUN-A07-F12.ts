import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A07-F12',
    title: 'Vertical and complex scripts',
    description: 'Vertical writing modes get room and upright digits.',
    expectedBehavior: 'The vertical rule is shown.',
    controls: [
      {
        name: 'mode',
        label: 'Writing mode',
        type: 'text',
        default: 'vertical-rl',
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
      out.textContent = String('writing-mode: ' + String(v.mode));
      target.append(el, out);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['label', 'Sale ends in'],
    ]),
);
