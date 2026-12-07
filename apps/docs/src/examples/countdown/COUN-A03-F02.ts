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
    featureId: 'COUN-A03-F02',
    title: 'Tick events',
    description:
      'war-tick carries remaining, elapsed, state and the typed parts (days, hours, minutes, seconds, total); interval sets the rate in ms.',
    expectedBehavior: 'The log updates at the chosen rate.',
    controls: [
      {
        name: 'interval',
        label: 'Interval (ms)',
        type: 'number',
        default: 500,
        min: 50,
        max: 2000,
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
      const button = (text: string, run: () => void): HTMLButtonElement => {
        const b = doc.createElement('button');
        b.type = 'button';
        b.textContent = text;
        b.addEventListener('click', run);
        return b;
      };
      void button;
      const el = countdown(doc, '', [
        ['duration', '2m'],
        ['interval', String(v.interval)],
        ['autostart', true],
      ]) as Counter;
      el.addEventListener('war-tick', (e) => {
        const { parts } = (
          e as CustomEvent<{ parts: { minutes: number; seconds: number } }>
        ).detail;
        say(`tick ${parts.minutes}m ${parts.seconds}s`);
      });
      target.append(el, log);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '2m'],
      ['interval', '500'],
      ['autostart', true],
    ]),
);
