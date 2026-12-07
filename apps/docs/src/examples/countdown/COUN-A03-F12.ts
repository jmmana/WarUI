import {
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

type Counter = HTMLElement & {
  start(): void;
  pause(): void;
  reset(): void;
  setTarget(value: string | number | Date | undefined): void;
  getRemaining(): number;
  calendarLink(kind?: 'google' | 'ics'): string | undefined;
};

export default countdownExample(
  {
    featureId: 'COUN-A03-F12',
    title: 'Programmatic control API',
    description:
      'start(), pause(), reset(), setTarget() and getRemaining() are safe before the element is mounted and during a run.',
    expectedBehavior:
      'The buttons control the timer; the readout shows getRemaining().',
    controls: [
      { name: 'duration', label: 'Duration', type: 'text', default: '2m' },
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const log = doc.createElement('output');
      log.style.display = 'block';
      const say = (text: string): void => {
        log.textContent = text;
      };
      const button = (text: string, run: () => void): HTMLButtonElement => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', run);
        return b;
      };
      void button;
      const el = countdown(doc, '', [
        ['duration', String(v.duration)],
      ]) as Counter;
      const read = button('getRemaining()', () =>
        say(`${Math.round(el.getRemaining() / 1000)}s left`),
      );
      target.append(
        el,
        button('Start', () => el.start()),
        button('Pause', () => el.pause()),
        button('Reset', () => el.reset()),
        button('Target +30s', () => el.setTarget(Date.now() + 30_000)),
        read,
        log,
      );
    },
  },
  (frame) => countdownSource(frame, '', [['duration', '2m']]),
);
