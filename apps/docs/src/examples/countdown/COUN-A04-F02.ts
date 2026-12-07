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
    featureId: 'COUN-A04-F02',
    title: 'Event and webinar start',
    description:
      'early-access (a duration) flips data-phase to early before the start and finished-text with an action slot switches to the live state; war-phase-change reports each step.',
    expectedBehavior:
      'The phase changes to early, then live, with a join link.',
    controls: [
      {
        name: 'early-access',
        label: 'Early access',
        type: 'text',
        default: '5s',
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
        ['duration', '12s'],
        ['early-access', String(v['early-access'])],
        ['autostart', true],
        ['finished-text', 'We are live'],
      ]) as Counter;
      const join = doc.createElement('a');
      join.slot = 'action';
      join.href = '#join';
      join.textContent = ' Join now';
      el.append(join);
      el.addEventListener('war-phase-change', (e) =>
        say(`phase: ${(e as CustomEvent<{ phase: string }>).detail.phase}`),
      );
      target.append(el, log);
    },
  },
  (frame) =>
    source(frame, '', [
      ['duration', '12s'],
      ['early-access', '5s'],
      ['finished-text', 'We are live'],
    ]),
);
