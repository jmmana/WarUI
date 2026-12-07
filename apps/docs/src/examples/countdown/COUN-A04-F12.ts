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
    featureId: 'COUN-A04-F12',
    title: 'Print and static output',
    description:
      'print-text shows a fixed text on paper instead of the live value; without it the time at print moment prints.',
    expectedBehavior:
      'Open the print preview: the fixed text replaces the digits.',
    controls: [
      {
        name: 'print-text',
        label: 'Print text',
        type: 'text',
        default: 'Starts at 9:00',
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
        ['duration', '2h'],
        ['autostart', true],
        ['print-text', String(v['print-text'])],
      ]) as Counter;
      target.append(el);
    },
  },
  (frame) =>
    source(frame, '', [
      ['duration', '2h'],
      ['print-text', 'Starts at 9:00'],
    ]),
);
