import { action, triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F11',
    title: 'Imperative stepping',
    description:
      'Use the buttons to step forward or backward through the cycle.',
    expectedBehavior:
      'Use the buttons to step forward or backward through the cycle.',
    controls: [],
    api: [
      {
        kind: 'member',
        name: 'toggle, stepNext, stepPrev',
        description:
          'Use the buttons to step forward or backward through the cycle.',
      },
    ],
  },
  (control, target, _values, refresh) => {
    action(target, 'Previous', () => {
      control.stepPrev();
      refresh();
    });
    action(target, 'Next', () => {
      control.stepNext();
      refresh();
    });
  },
);
