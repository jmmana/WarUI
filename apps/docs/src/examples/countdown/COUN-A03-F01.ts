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
    featureId: 'COUN-A03-F01',
    title: 'Finish event and callback',
    description:
      'war-finish fires exactly once when the countdown ends, even if the tab slept past the deadline; reset starts a new run.',
    expectedBehavior: 'The log shows one finish per run.',
    controls: [
      { name: 'duration', label: 'Duration', type: 'text', default: '5s' },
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
        ['autostart', true],
      ]) as Counter;
      el.addEventListener('war-finish', () => say('war-finish fired once'));
      target.append(
        el,
        button('Restart', () => el.reset()),
        log,
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '5s'],
      ['autostart', true],
    ]),
);
