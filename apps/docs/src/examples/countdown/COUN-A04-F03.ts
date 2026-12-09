import {
  countdown,
  countdownExample as example,
  countdownSource as source,
} from '../../lib/countdown-example.js';

type Counter = HTMLElement & {
  start(): void;
  restart(): void;
  add(ms: number): boolean;
  extendIfWithin(windowMs: number, extendMs: number): boolean;
  getRemaining(): number;
};

export default example(
  {
    featureId: 'COUN-A04-F03',
    title: 'Quiz and exam timer',
    description:
      'A section timer with warning-at, add() for extra time and war-finish for auto-submit.',
    expectedBehavior:
      'Add extra time before the end; at zero the quiz submits.',
    controls: [
      {
        name: 'extra',
        label: 'Extra seconds',
        type: 'number',
        default: 10,
        min: 1,
        max: 60,
      },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      const say = (text: string): void => {
        log.textContent = text;
      };
      const btn = (text: string, run: () => void): HTMLButtonElement => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', run);
        return b;
      };
      void say;
      void btn;
      const el = countdown(doc, '', [
        ['duration', '20s'],
        ['warning-at', '8s'],
        ['danger-at', '4s'],
        ['autostart', true],
      ]) as Counter;
      el.addEventListener('war-finish', () =>
        say('Time is up: answers submitted'),
      );
      target.append(
        el,
        btn('Add extra time', () => el.add(Number(v.extra) * 1000)),
        log,
      );
    },
  },
  (frame) =>
    source(frame, '', [
      ['duration', '20s'],
      ['warning-at', '8s'],
      ['autostart', true],
    ]),
);
