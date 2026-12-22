import type { Example } from '../../lib/examples.js';
import {
  renderScheduler,
  schedulerSources,
} from '../../lib/scheduler-example.js';

const example: Example = {
  featureId: 'SCHE-A08-F02',
  title: 'Repeated events',
  description:
    'A weekly event with a repeat rule; moving one occurrence excludes it from the series and saves it on its own.',
  expectedBehavior: 'The review appears every Thursday of the month.',
  element: 'war-scheduler',
  status: 'stable',
  controls: [],
  sources: schedulerSources(' view="month"'),
  async render(target, values) {
    void values;
    await renderScheduler(target, { view: 'month' });
  },
};

export default example;
