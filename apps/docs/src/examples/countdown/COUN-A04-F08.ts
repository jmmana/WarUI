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
    featureId: 'COUN-A04-F08',
    title: 'Launch and release pages',
    description:
      'page fills the screen with the countdown over background content; the reveal slot appears when it ends.',
    expectedBehavior:
      'When the countdown ends the reveal text replaces the background.',
    controls: [
      { name: 'duration', label: 'Duration', type: 'text', default: '6s' },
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
        ['page', true],
      ]) as Counter;
      el.style.minBlockSize = '12rem';
      const bg = doc.createElement('p');
      bg.slot = 'background';
      bg.textContent = 'Something big is coming';
      const reveal = doc.createElement('p');
      reveal.slot = 'reveal';
      reveal.textContent = 'It is here!';
      el.append(bg, reveal);
      target.append(el);
    },
  },
  (frame) =>
    source(frame, '', [
      ['duration', '6s'],
      ['autostart', true],
      ['page', true],
    ]),
);
