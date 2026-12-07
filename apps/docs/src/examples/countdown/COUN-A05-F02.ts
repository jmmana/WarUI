import {
  check,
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
    featureId: 'COUN-A05-F02',
    title: 'Keyboard map',
    description:
      'With keys the countdown takes focus: Space or Enter starts and pauses, R resets, I speaks the time and + or - adjust by key-step; WAR_COUNTDOWN_KEYS lists them.',
    expectedBehavior: 'Focus the timer and press the keys.',
    controls: [check('keys', 'Keys enabled', true)],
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
        ['duration', '2m'],
        ['key-step', '10s'],
        ['label', 'Focus timer'],
        ...(v.keys ? ([['keys', true]] as const) : []),
      ]) as Described;
      target.append(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '2m'],
      ['keys', true],
      ['key-step', '10s'],
    ]),
);
