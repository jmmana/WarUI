import { check, choice } from '../../lib/element-example.js';
import { createExpandExample } from '../../lib/tree-view-expand-example.js';

export default createExpandExample({
  featureId: 'TREE-A03-F11',
  title: 'Animated opening',
  description: 'The rows under a node grow and shrink.',
  expectedBehavior:
    'Only those rows move; with less motion the change is instant.',
  script: "tree.animation = { duration: 200, easing: 'ease-out' };",
  controls: [
    check('animation', 'animation', true),
    {
      name: 'duration',
      label: 'Duration (ms)',
      type: 'number',
      default: 200,
      min: 0,
      max: 1000,
    },
    choice('easing', 'Easing', 'ease-out', [
      'ease-out',
      'ease-in-out',
      'linear',
    ]),
    check('reduced', 'Simulate reduced motion'),
  ],
  properties: (values) => ({
    animation:
      values.animation === true && values.reduced !== true
        ? { duration: Number(values.duration), easing: String(values.easing) }
        : false,
  }),
});
