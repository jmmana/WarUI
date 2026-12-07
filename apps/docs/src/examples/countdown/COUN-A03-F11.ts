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
    featureId: 'COUN-A03-F11',
    title: 'Sound and haptic hooks',
    description:
      'cue-at lists times for war-cue; the host plays a sound or vibrates in its own listener, and nothing plays by default.',
    expectedBehavior:
      'Tick the box to opt in; a cue vibrates where supported and logs.',
    controls: [check('vibrate', 'Vibrate on cue', false)],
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
        ['duration', '40s'],
        ['cue-at', '30s,20s,10s'],
        ['autostart', true],
      ]) as Counter;
      el.addEventListener('war-cue', (e) => {
        if (v.vibrate) navigator.vibrate?.(100);
        say(
          `Cue at ${(e as CustomEvent<{ at: number }>).detail.at}s (${v.vibrate ? 'vibrating' : 'silent'})`,
        );
      });
      target.append(el, log);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '40s'],
      ['cue-at', '30s,20s,10s'],
      ['autostart', true],
    ]),
);
