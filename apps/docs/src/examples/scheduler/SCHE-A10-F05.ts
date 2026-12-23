import type { Example } from '../../lib/examples.js';
import {
  renderScheduler,
  schedulerSources,
  SCHEDULER_RESOURCES,
} from '../../lib/scheduler-example.js';

const example: Example = {
  featureId: 'SCHE-A10-F05',
  title: 'Resources as day columns',
  description: 'Rooms or people are columns of the day view.',
  expectedBehavior: 'Dragging an event to another column changes its resource.',
  element: 'war-scheduler',
  status: 'stable',
  controls: [],
  sources: schedulerSources(' view="day"'),
  async render(target, values) {
    void values;
    await renderScheduler(target, {
      view: 'day',
      resources: SCHEDULER_RESOURCES,
    });
  },
};

export default example;
