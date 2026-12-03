import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F08',
    title: 'Multiple targets and schedule',
    description:
      'Moves through a list of upcoming targets and shows the next one; past entries are skipped.',
    expectedBehavior:
      'When the next session starts the countdown moves to the following entry.',
    controls: [check('includePast', 'Include a past entry', true)],
    render(target, values) {
      const el = countdown(target.ownerDocument, '', []) as HTMLElement & {
        add(ms: number): boolean;
        pause(): void;
        resume(): void;
        reset(): void;
      };
      el.setAttribute('label', 'Multiple targets and schedule');
      target.replaceChildren(el);
      const now = Date.now();
      (el as HTMLElement & { targets?: unknown }).targets = [
        ...(values.includePast ? [now - 60_000] : []),
        now + 20_000,
        now + 60_000,
      ];
    },
  },
  (frame) => countdownSource(frame, '', []),
);
