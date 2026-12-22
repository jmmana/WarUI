import type { Example } from '../../lib/examples.js';
import {
  renderScheduler,
  schedulerSources,
} from '../../lib/scheduler-example.js';

const example: Example = {
  featureId: 'SCHE-A11-F08',
  title: 'Working hours and blocked time',
  description:
    'Hours outside work are shaded and blocked time cannot be booked.',
  expectedBehavior:
    'Moving an event onto blocked time is refused and announced.',
  element: 'war-scheduler',
  status: 'stable',
  controls: [
    {
      name: 'only',
      label: 'Refuse outside working hours',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: schedulerSources(),
  async render(target, values) {
    await renderScheduler(target, {
      businessHours: { start: '09:00', end: '17:00' },
      businessHoursOnly: Boolean(values.only),
      blockedTimes: [
        { start: '2026-03-04T12:00:00Z', end: '2026-03-04T13:00:00Z' },
      ],
    });
  },
};

export default example;
