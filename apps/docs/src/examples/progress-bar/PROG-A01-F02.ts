import { check } from '../../lib/element-example.js';
import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F02',
  title: 'Indeterminate mode',
  expectedBehavior:
    'Turn on a known amount to replace the moving indicator with a value. Reduced-motion preferences leave a static indicator.',
  attributes: [
    ['indeterminate', true],
    ['label', 'Search progress'],
  ],
  controls: [check('known', 'Amount known')],
  api: [
    {
      kind: 'Property',
      name: 'indeterminate',
      type: 'boolean',
      description: 'Shows ongoing work with no accessible value.',
    },
  ],
  setup(bar, _target, values) {
    if (values.known) void bar.setValue(0);
  },
  code: 'bar.indeterminate = true;\nawait bar.setValue(0);',
});
