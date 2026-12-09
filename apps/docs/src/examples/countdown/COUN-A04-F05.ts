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
    featureId: 'COUN-A04-F05',
    title: 'OTP and resend timers',
    description:
      'The code can be resent when the wait ends; restart() starts the wait again explicitly.',
    expectedBehavior:
      'The button enables after the wait; pressing it restarts the timer.',
    controls: [{ name: 'wait', label: 'Wait', type: 'text', default: '10s' }],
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
        ['duration', String(v.wait)],
        ['autostart', true],
      ]) as Counter;
      const resend = btn('Resend code', () => {
        el.restart();
        resend.disabled = true;
      });
      resend.disabled = true;
      el.addEventListener('war-finish', () => {
        resend.disabled = false;
      });
      target.append(el, resend);
    },
  },
  (frame) =>
    source(frame, '', [
      ['duration', '30s'],
      ['autostart', true],
    ]),
);
