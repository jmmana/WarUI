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
    featureId: 'COUN-A03-F06',
    title: 'Reminders and notifications',
    description:
      'reminders lists times at which war-reminder fires; the host decides how to notify and no network call is made.',
    expectedBehavior: 'A reminder line appears at each listed time.',
    controls: [
      {
        name: 'reminders',
        label: 'Reminders',
        type: 'text',
        default: '45s,15s',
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
        ['duration', '1m'],
        ['reminders', String(v.reminders)],
        ['autostart', true],
      ]) as Counter;
      el.addEventListener('war-reminder', (e) =>
        say(`Reminder: ${(e as CustomEvent<{ at: number }>).detail.at}s left`),
      );
      target.append(el, log);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '1m'],
      ['reminders', '45s,15s'],
      ['autostart', true],
    ]),
);
