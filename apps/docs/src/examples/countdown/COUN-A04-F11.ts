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
    featureId: 'COUN-A04-F11',
    title: 'Events and analytics-free hooks',
    description:
      'war-start, war-pause, war-resume, war-reset and war-finish carry plain data; nothing is sent anywhere.',
    expectedBehavior: 'Each action shows the plain payload the host receives.',
    controls: [
      { name: 'duration', label: 'Duration', type: 'text', default: '30s' },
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
        ['duration', String(v.duration)],
      ]) as Counter;
      for (const name of ['start', 'pause', 'resume', 'reset', 'finish'])
        el.addEventListener(`war-${name}`, (e) =>
          say(`${name} ${JSON.stringify((e as CustomEvent).detail)}`),
        );
      const hook = el as Counter & {
        pause(): void;
        resume(): void;
        reset(): void;
      };
      target.append(
        el,
        btn('Start', () => hook.start()),
        btn('Pause', () => hook.pause()),
        btn('Resume', () => hook.resume()),
        btn('Reset', () => hook.reset()),
        log,
      );
    },
  },
  (frame) => source(frame, '', [['duration', '30s']]),
);
