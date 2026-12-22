import type { Example } from '../../lib/examples.js';
import {
  renderScheduler,
  schedulerSources,
} from '../../lib/scheduler-example.js';

const example: Example = {
  featureId: 'SCHE-A09-F01',
  title: 'Display time zone',
  description:
    'Events are stored in UTC and shown in the chosen IANA zone, across daylight saving changes.',
  expectedBehavior:
    'The times move with the zone; the stored events do not change.',
  element: 'war-scheduler',
  status: 'stable',
  controls: [
    {
      name: 'zone',
      label: 'Time zone',
      type: 'select',
      default: 'America/New_York',
      options: [
        { value: 'UTC', label: 'UTC' },
        { value: 'America/New_York', label: 'America/New_York' },
        { value: 'America/Bogota', label: 'America/Bogota' },
        { value: 'Europe/Madrid', label: 'Europe/Madrid' },
        { value: 'Australia/Sydney', label: 'Australia/Sydney' },
      ],
    },
  ],
  sources: schedulerSources(' time-zone="America/New_York"'),
  async render(target, values) {
    await renderScheduler(target, { timeZone: String(values.zone) });
  },
};

export default example;
