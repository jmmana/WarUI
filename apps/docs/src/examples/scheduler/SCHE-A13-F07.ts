import type { Example } from '../../lib/examples.js';
import {
  renderScheduler,
  schedulerSources,
  SCHEDULER_EVENTS,
} from '../../lib/scheduler-example.js';

const example: Example = {
  featureId: 'SCHE-A13-F07',
  title: 'Load by visible range',
  description:
    'A provider function is asked for the events of each shown range.',
  expectedBehavior:
    'A loading note shows while it works; a failure offers Retry.',
  element: 'war-scheduler',
  status: 'stable',
  controls: [],
  sources: schedulerSources(
    '',
    'scheduler.provider = async ({ start, end }) => load(start, end);',
  ),
  async render(target, values) {
    void values;
    await renderScheduler(target, {
      provider: async () => SCHEDULER_EVENTS,
    });
  },
};

export default example;
