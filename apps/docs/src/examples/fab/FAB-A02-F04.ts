import { dialSource, fabExample, mountDial } from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F04',
    title: 'Staggered animation',
    description:
      'stagger sets the delay in milliseconds between consecutive actions while the dial opens. Under reduced motion the actions appear at once.',
    expectedBehavior:
      'Opening the dial reveals the actions one after another; 0 shows them together.',
    controls: [
      {
        name: 'stagger',
        label: 'Stagger (ms)',
        type: 'number',
        default: 80,
        min: 0,
        max: 500,
      },
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['stagger', String(values.stagger)],
      ];
      mountDial(target, attributes);
    },
  },
  (frame) => dialSource(frame, [['stagger', '80']]),
);
