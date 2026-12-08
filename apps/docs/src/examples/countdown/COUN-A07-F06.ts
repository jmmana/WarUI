import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A07-F06',
    title: 'Numbering systems and digits',
    description: 'Digits can display natively while data stays unchanged.',
    expectedBehavior: 'Native digits are shown for the system.',
    controls: [
      {
        name: 'system',
        label: 'Numbering system',
        type: 'text',
        default: 'arab',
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
        new Intl.NumberFormat('en', {
          numberingSystem: String(v.system),
        }).format(1234),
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
