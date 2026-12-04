import { check } from '../../lib/element-example.js';
import { button, progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F09',
  title: 'Transition from unknown to known',
  expectedBehavior:
    'Switch between unknown progress and 45%. The two indicators fade between states. Turn off transitions to compare.',
  attributes: [['indeterminate', true]],
  controls: [check('transition', 'Animate transitions', true)],
  api: [
    {
      kind: 'Property',
      name: 'transition',
      type: 'boolean',
      description: 'Allows short crossfades. Reduced motion overrides it.',
    },
  ],
  setup(bar, target, values) {
    bar.transition = values.transition !== false;
    button(target, 'Report 45%', () => {
      void bar.setValue(45);
    });
    button(target, 'Clear the amount', () => {
      void bar.setValue(undefined);
    });
  },
  code: 'bar.transition = true;\nawait bar.setValue(45);\nawait bar.setValue(undefined);',
});
