import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F10',
    title: 'Add and subtract time',
    description:
      'Adds or removes time while running, such as a bonus extension. Changes are reported with war-add.',
    expectedBehavior:
      'The buttons change the remaining time by thirty seconds.',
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
      el.setAttribute('label', 'Add and subtract time');
      target.replaceChildren(el);
      const button = (host: HTMLElement, label: string, run: () => void) => {
        const b = host.ownerDocument.createElement('button');
        b.textContent = label;
        b.addEventListener('click', run);
        host.append(b);
      };
      button(target, '+30 s', () => el.add(30000));
      button(target, '-30 s', () => el.add(-30000));
    },
  },
  (frame) => countdownSource(frame, '', [['duration', '2m']]),
);
