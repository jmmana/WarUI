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
    featureId: 'COUN-A04-F01',
    title: 'Sale and promotion banner',
    description:
      'A countdown with a message and a call to action; hide-when-finished removes the banner when the sale is over.',
    expectedBehavior: 'The banner disappears when the timer ends.',
    controls: [
      { name: 'duration', label: 'Duration', type: 'text', default: '8s' },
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
        ['duration', String(v.duration)],
        ['autostart', true],
        ['hide-when-finished', true],
      ]) as Counter;
      const banner = doc.createElement('p');
      banner.append('Summer sale ends in ', el, ' ');
      const cta = doc.createElement('a');
      cta.href = '#sale';
      cta.textContent = 'Shop now';
      banner.append(cta);
      target.append(banner);
    },
  },
  (frame) =>
    source(frame, '', [
      ['duration', '8s'],
      ['autostart', true],
      ['hide-when-finished', true],
    ]),
);
