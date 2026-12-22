import type { Example } from '../../lib/examples.js';
import {
  renderScheduler,
  schedulerSources,
} from '../../lib/scheduler-example.js';

const example: Example = {
  featureId: 'SCHE-A05-F12',
  title: '"+N more" in the month view',
  description: 'A month day shows a few events and counts the rest.',
  expectedBehavior: 'Choosing "+N more" opens that day.',
  element: 'war-scheduler',
  status: 'stable',
  controls: [
    { name: 'max', label: 'Events per day', type: 'number', default: 1 },
  ],
  sources: schedulerSources(' view="month" max-events-per-day="1"'),
  async render(target, values) {
    await renderScheduler(target, {
      view: 'month',
      maxEventsPerDay: Number(values.max),
    });
  },
};

export default example;
