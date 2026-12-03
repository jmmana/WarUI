import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F09',
    title: 'Pause, resume and reset',
    description:
      'Pauses and resumes while keeping accuracy and resets to the start. State is exposed.',
    expectedBehavior:
      'Pause freezes the value, resume continues exactly, reset returns to the start.',
    controls: [],
    render(target, values) {
      const el = countdown(target.ownerDocument, '', [
        ['duration', '2m'],
        ['autostart', true],
      ]) as HTMLElement & {
        add(ms: number): boolean;
        pause(): void;
        resume(): void;
        reset(): void;
      };
      el.setAttribute('label', 'Pause, resume and reset');
      target.replaceChildren(el);
      const button = (host: HTMLElement, label: string, run: () => void) => {
        const b = host.ownerDocument.createElement('button');
        b.textContent = label;
        b.addEventListener('click', run);
        host.append(b);
      };
      button(target, 'Pause', () => el.pause());
      button(target, 'Resume', () => el.resume());
      button(target, 'Reset', () => el.reset());
    },
  },
  (frame) => countdownSource(frame, '', [['duration', '2m']]),
);
