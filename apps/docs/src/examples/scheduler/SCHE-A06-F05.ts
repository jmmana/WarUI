import type { Example } from '../../lib/examples.js';
import {
  renderScheduler,
  schedulerSources,
} from '../../lib/scheduler-example.js';

const example: Example = {
  featureId: 'SCHE-A06-F05',
  title: 'Your own editing form',
  description:
    'Content in the details slot is shown in a dialog after an event or free time is chosen; the application owns the form.',
  expectedBehavior:
    'Choosing an event opens the dialog with the form; Escape or Close closes it.',
  element: 'war-scheduler',
  status: 'stable',
  controls: [],
  sources: schedulerSources(),
  async render(target, values) {
    void values;
    const scheduler = await renderScheduler(target, {});
    const form = target.ownerDocument.createElement('form');
    form.slot = 'details';
    form.method = 'dialog';
    form.innerHTML =
      '<label>Title <input name="title"></label> <button>Save</button>';
    scheduler.append(form);
  },
};

export default example;
