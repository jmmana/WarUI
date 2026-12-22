import type { Example } from '../../lib/examples.js';
import {
  renderScheduler,
  schedulerSources,
} from '../../lib/scheduler-example.js';

const example: Example = {
  featureId: 'SCHE-A07-F01',
  title: 'Create, move and resize',
  description:
    'Drag free time to choose it, drag an event to move it, drag its lower edge to resize. With the keyboard: Enter on a slot, Alt or Shift with the arrows on an event.',
  expectedBehavior:
    'Each action is reported by a cancelable event before it is kept. Read-only turns editing off.',
  element: 'war-scheduler',
  status: 'stable',
  controls: [
    { name: 'readonly', label: 'Read only', type: 'checkbox', default: false },
  ],
  sources: schedulerSources(),
  async render(target, values) {
    await renderScheduler(target, { readonly: Boolean(values.readonly) });
  },
};

export default example;
