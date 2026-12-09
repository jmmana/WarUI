import {
  choice,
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
    featureId: 'COUN-A03-F04',
    title: 'Auto-start and deferred start',
    description:
      'start-at starts at an instant, start-when="load" or "visible" starts on load or when scrolled into view; otherwise it waits for start().',
    expectedBehavior: 'Choose a rule; manual waits for the button.',
    controls: [
      choice('rule', 'Start rule', 'manual', [
        'manual',
        'load',
        'visible',
        'start-at',
      ]),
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
      const rule = String(v.rule);
      const el = countdown(doc, '', [
        ['duration', '30s'],
        ...(rule === 'load' || rule === 'visible'
          ? ([['start-when', rule]] as const)
          : []),
        ...(rule === 'start-at'
          ? ([['start-at', String(Date.now() + 3000)]] as const)
          : []),
      ]) as Counter;
      target.append(
        el,
        button('Start now', () => el.start()),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '30s'],
      ['start-when', 'visible'],
    ]),
);
