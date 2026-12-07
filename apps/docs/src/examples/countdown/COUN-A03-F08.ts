import {
  check,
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
    featureId: 'COUN-A03-F08',
    title: 'Persistence across reloads',
    description:
      'persist-key stores the absolute start time so a duration countdown keeps running after a reload; storage is optional and failures are ignored.',
    expectedBehavior: 'Start, reload the page and it keeps counting.',
    controls: [check('session', 'Use sessionStorage', false)],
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
        ['duration', '10m'],
        ['persist-key', 'docs-demo'],
        ['persist-storage', v.session ? 'session' : 'local'],
      ]) as Counter;
      target.append(
        el,
        button('Start', () => el.start()),
        button('Reset', () => el.reset()),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['persist-key', 'checkout'],
    ]),
);
