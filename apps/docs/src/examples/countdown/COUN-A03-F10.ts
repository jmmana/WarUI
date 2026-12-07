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
    featureId: 'COUN-A03-F10',
    title: 'Pause when hidden',
    description:
      'pause-when-hidden pauses a running timer while the tab is hidden and resumes it when it is visible again.',
    expectedBehavior: 'Switch tabs: the time does not run while hidden.',
    controls: [check('pause-when-hidden', 'Pause when hidden', true)],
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
        ['duration', '25m'],
        ['autostart', true],
        ...(v['pause-when-hidden']
          ? ([['pause-when-hidden', true]] as const)
          : []),
      ]) as Counter;
      target.append(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['duration', '25m'],
      ['autostart', true],
      ['pause-when-hidden', true],
    ]),
);
