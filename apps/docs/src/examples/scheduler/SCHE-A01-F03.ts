import type { WarScheduler } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  renderScheduler,
  schedulerSources,
} from '../../lib/scheduler-example.js';

const example: Example = {
  featureId: 'SCHE-A01-F03',
  title: 'Week view and view switch',
  description:
    'A week with timed, overlapping and all-day events, and buttons for the other views.',
  expectedBehavior:
    'Previous, next and Today move by a week; overlapping events sit side by side.',
  element: 'war-scheduler',
  status: 'stable',
  controls: [
    {
      name: 'view',
      label: 'View',
      type: 'select',
      default: 'week',
      options: [
        { value: 'day', label: 'day' },
        { value: 'week', label: 'week' },
        { value: 'work-week', label: 'work-week' },
        { value: 'month', label: 'month' },
        { value: 'agenda', label: 'agenda' },
      ],
    },
  ],
  sources: schedulerSources(),
  async render(target, values) {
    await renderScheduler(target, {
      view: values.view as WarScheduler['view'],
    });
  },
};

export default example;
