import {
  choice,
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
    featureId: 'COUN-A04-F09',
    title: 'Progress toward a deadline',
    description:
      'progress-from sets the start of the range; the bar shows the elapsed share with show-percent.',
    expectedBehavior: 'The bar grows toward the deadline.',
    controls: [choice('progress', 'Style', 'bar', ['bar', 'ring'])],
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
        ['target', new Date(Date.now() + 60_000).toISOString()],
        ['progress-from', new Date(Date.now() - 20_000).toISOString()],
        ['progress', String(v.progress)],
        ['show-percent', true],
        ['autostart', true],
      ]) as Counter;
      target.append(el);
    },
  },
  (frame) =>
    source(frame, '', [
      ['target', '2026-12-31T00:00:00Z'],
      ['progress-from', '2026-10-01T00:00:00Z'],
      ['progress', 'bar'],
      ['show-percent', true],
    ]),
);
