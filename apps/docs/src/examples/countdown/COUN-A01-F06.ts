import {
  check,
  choice,
  countdown,
  countdownExample,
  countdownSource,
} from '../../lib/countdown-example.js';

export default countdownExample(
  {
    featureId: 'COUN-A01-F06',
    title: 'Business-hours and working-day countdown',
    description:
      'Counts only working time supplied by the host calendar, skipping nights, weekends and holidays.',
    expectedBehavior:
      'With the calendar on, the remaining time is shorter than the wall-clock distance.',
    controls: [check('working', 'Working time only', true)],
    render(target, values) {
      const el = countdown(target.ownerDocument, '', [
        ['target', new Date(Date.now() + 7 * 86_400_000).toISOString()],
      ]) as HTMLElement & {
        add(ms: number): boolean;
        pause(): void;
        resume(): void;
        reset(): void;
      };
      el.setAttribute('label', 'Business-hours and working-day countdown');
      target.replaceChildren(el);
      if (values.working)
        (el as HTMLElement & { workCalendar?: unknown }).workCalendar = {
          days: [1, 2, 3, 4, 5],
          shifts: ['09:00-17:00'],
        };
    },
  },
  (frame) => countdownSource(frame, '', [['target', '2030-01-01T00:00:00Z']]),
);
