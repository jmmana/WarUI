import { check } from '../../lib/element-example.js';
import {
  button,
  output,
  progressBarExample,
} from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F06',
  title: 'Completion and success state',
  expectedBehavior:
    'Complete the upload twice to see that it emits once. Reset explicitly or let the bar reset after its completion transition.',
  attributes: [
    ['value', '66'],
    ['success-message', 'Upload complete'],
  ],
  controls: [check('reset', 'Automatically reset')],
  api: [
    {
      kind: 'Properties',
      name: 'complete, autoReset, successMessage',
      description:
        'Read completion and configure the optional automatic reset and message.',
    },
    {
      kind: 'Event',
      name: 'war-progress-complete',
      description: 'Emitted once per completed run.',
    },
  ],
  setup(bar, target, values) {
    bar.autoReset = values.reset === true;
    const result = output(target);
    let completions = 0;
    bar.addEventListener('war-progress-complete', () => {
      result.value = `Completions: ${++completions}`;
    });
    button(target, 'Finish upload', () => {
      void bar.finish();
    });
    button(target, 'Reset', () => {
      void bar.reset();
    });
  },
  code: 'bar.addEventListener("war-progress-complete", () => showConfirmation());\nawait bar.finish();',
});
