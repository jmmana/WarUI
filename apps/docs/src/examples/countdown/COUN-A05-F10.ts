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
    featureId: 'COUN-A05-F10',
    title: 'Reduced motion',
    description:
      'Digit animation stops under prefers-reduced-motion; motion="reduce" or "full" overrides the system setting.',
    expectedBehavior: 'With reduce the digits change without animation.',
    controls: [choice('motion', 'Motion', 'auto', ['auto', 'reduce', 'full'])],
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
        ['duration', '1m'],
        ['units', 'm,s'],
        ['format', 'units'],
        ['digit-animation', 'roll'],
        ['motion', String(v.motion)],
        ['autostart', true],
      ]) as Described;
      target.append(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '1m'],
      ['digit-animation', 'roll'],
      ['motion', 'reduce'],
    ]),
);
