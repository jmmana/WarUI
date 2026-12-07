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
    featureId: 'COUN-A04-F04',
    title: 'Session timeout warning',
    description:
      'reset-on-activity restarts the timer on clicks, keys and scrolling until warning-at; Extend and Sign out are host buttons.',
    expectedBehavior:
      'Interact with the page: the timer resets until the warning window.',
    controls: [
      { name: 'warning-at', label: 'Warning at', type: 'text', default: '10s' },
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
        ['duration', '30s'],
        ['warning-at', String(v['warning-at'])],
        ['reset-on-activity', true],
        ['autostart', true],
      ]) as Counter;
      el.addEventListener('war-finish', () => say('Signed out'));
      target.append(
        el,
        btn('Extend session', () => el.restart()),
        btn('Sign out', () => say('Signed out')),
        log,
      );
    },
  },
  (frame) =>
    source(frame, '', [
      ['duration', '30s'],
      ['warning-at', '10s'],
      ['reset-on-activity', true],
      ['autostart', true],
    ]),
);
