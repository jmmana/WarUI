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
    featureId: 'COUN-A03-F09',
    title: 'Sync across tabs',
    description:
      'sync-key shares start, pause and reset between tabs through a local BroadcastChannel; nothing leaves the browser.',
    expectedBehavior: 'Open this page in two tabs and press Start in one.',
    controls: [
      {
        name: 'sync-key',
        label: 'Sync key',
        type: 'text',
        default: 'docs-demo',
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
        ['duration', '10m'],
        ['sync-key', String(v['sync-key'])],
      ]) as Counter;
      target.append(
        el,
        button('Start', () => el.start()),
        button('Pause', () => el.pause()),
        button('Reset', () => el.reset()),
      );
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '10m'],
      ['sync-key', 'focus'],
    ]),
);
