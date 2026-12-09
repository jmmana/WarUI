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
    featureId: 'COUN-A04-F07',
    title: 'Auction and deadline timers',
    description:
      'extendIfWithin(window, extension) adds time to late bids; warning-at and danger-at drive the urgency colours.',
    expectedBehavior: 'Bid inside the last seconds to extend the auction.',
    controls: [
      {
        name: 'extension',
        label: 'Extension (s)',
        type: 'number',
        default: 10,
        min: 1,
        max: 60,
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
        ['duration', '25s'],
        ['warning-at', '10s'],
        ['danger-at', '5s'],
        ['autostart', true],
      ]) as Counter;
      el.addEventListener('war-extend', () => say('Bid extended the auction'));
      target.append(
        el,
        btn('Place bid', () => {
          if (!el.extendIfWithin(8000, Number(v.extension) * 1000))
            say('Bid accepted, no extension');
        }),
        log,
      );
    },
  },
  (frame) =>
    source(frame, '', [
      ['duration', '25s'],
      ['warning-at', '10s'],
      ['danger-at', '5s'],
      ['autostart', true],
    ]),
);
