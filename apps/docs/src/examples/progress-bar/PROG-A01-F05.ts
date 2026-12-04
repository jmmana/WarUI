import { check } from '../../lib/element-example.js';
import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F05',
  title: 'Step-based progress',
  expectedBehavior:
    'Jump directly to any step in a three-step setup. The middle segment expands when custom widths are enabled.',
  attributes: [
    ['current-step', '2'],
    ['label', 'Setup progress'],
  ],
  controls: [
    {
      name: 'step',
      label: 'Current step',
      type: 'number',
      default: 2,
      min: 0,
      max: 3,
    },
    check('weighted', 'Use custom widths', true),
  ],
  api: [
    {
      kind: 'Properties',
      name: 'steps, currentStep',
      description:
        'Provide a count or an array of weighted, labelled segments and set the current step.',
    },
  ],
  setup(bar, _target, values) {
    bar.steps = [
      { label: 'Details' },
      { label: 'Verification', weight: values.weighted === false ? 1 : 3 },
      { label: 'Finish' },
    ];
    bar.currentStep = Number(values.step ?? 2);
  },
  code: 'bar.steps = [{ label: "Details" }, { label: "Verification", weight: 3 }, { label: "Finish" }];\nbar.currentStep = 2;',
});
