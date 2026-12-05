import { triStateExample } from '../../lib/tri-state-example.js';

export default triStateExample(
  {
    featureId: 'TRIS-A01-F10',
    title: 'Cancel changes',
    description:
      'Switch on cancellation and verify that the value stays the same on activation.',
    expectedBehavior:
      'Switch on cancellation and verify that the value stays the same on activation.',
    controls: [
      {
        name: 'prevent',
        label: 'Cancel change events',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'member',
        name: 'war-input, war-change, preventDefault',
        description:
          'Switch on cancellation and verify that the value stays the same on activation.',
      },
    ],
  },
  (control, _target, values) => {
    if (values.prevent)
      control.addEventListener('war-change', (event) => event.preventDefault());
  },
);
