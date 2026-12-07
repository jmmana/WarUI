import {
  choice,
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
    featureId: 'COUN-A05-F05',
    title: 'Data as text alternative',
    description:
      'text-alt shows the time as a sentence (visible) or only to assistive technology (sr); describe() returns it.',
    expectedBehavior: 'The sentence follows the countdown.',
    controls: [
      choice('text-alt', 'Text alternative', 'visible', ['visible', 'sr']),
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
        ['duration', '125m'],
        ['label', 'Launch'],
        ['autostart', true],
        ['text-alt', String(v['text-alt'])],
      ]) as Described;
      target.append(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '125m'],
      ['label', 'Launch'],
      ['text-alt', 'visible'],
    ]),
);
