import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F07',
    title: 'Count up (elapsed time)',
    description:
      'Counts up from a start moment as a stopwatch or time since an event. Direction is switchable.',
    expectedBehavior:
      'Elapsed time grows; switching the direction counts down toward the target instead.',
    controls: [choice('direction', 'Direction', 'up', ['up', 'down'])],
    render(target, values) {
      const el = countdown(target.ownerDocument, '', [
        ['target', new Date(Date.now() - 90_000).toISOString()],
        ['direction', String(values.direction)],
      ]) as HTMLElement & {
        add(ms: number): boolean;
        pause(): void;
        resume(): void;
        reset(): void;
      };
      el.setAttribute('label', 'Count up (elapsed time)');
      target.replaceChildren(el);
    },
  },
  (frame) =>
    countdownSource(frame, '', [
      ['direction', 'up'],
      ['target', '2026-01-01T00:00:00Z'],
    ]),
);
