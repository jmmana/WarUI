import { check } from '../../lib/element-example.js';
import {
  button,
  output,
  progressBarExample,
} from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F11',
  title: 'Monotonic and reversible values',
  expectedBehavior:
    'Try reducing progress from 68% to 25%. Monotonic mode refuses it and reports the attempt. Otherwise the fill reverses.',
  attributes: [['value', '68']],
  controls: [check('monotonic', 'Refuse backward updates')],
  api: [
    {
      kind: 'Property',
      name: 'monotonic',
      type: 'boolean',
      description:
        'Refuses backward updates and reports a backward event. Reset starts a fresh run.',
    },
  ],
  setup(bar, target, values) {
    bar.monotonic = values.monotonic === true;
    const result = output(target);
    bar.addEventListener('war-progress-invalid', ({ detail }) => {
      result.value = `Ignored ${detail.input}% (${detail.reason})`;
    });
    button(target, 'Report 25%', () => {
      void bar.setValue(25);
    });
  },
  code: 'bar.monotonic = true;\nawait bar.setValue(68);\nawait bar.setValue(25);',
});
