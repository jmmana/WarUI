import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

type Described = HTMLElement & {
  describe(): string;
  describeChanges(): string;
  announceNow(): string;
};

export default countdownExample(
  {
    featureId: 'COUN-A05-F08',
    title: 'Tooltips and hover content',
    description:
      'hint shows a tooltip on hover and focus, stays while hovered, closes with Escape and is linked with aria-describedby.',
    expectedBehavior: 'Hover or focus the timer to see the hint.',
    controls: [
      {
        name: 'hint',
        label: 'Hint',
        type: 'text',
        default: 'Time left to claim the offer',
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      const btn = (text: string, run: () => void): HTMLButtonElement => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', run);
        return b;
      };
      void btn;
      const el = countdown(doc, '', [
        ['duration', '10m'],
        ['keys', true],
        ['hint', String(v.hint)],
        ['label', 'Offer'],
        ['autostart', true],
      ]) as Described;
      target.append(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['hint', 'Time left to claim the offer'],
    ]),
);
