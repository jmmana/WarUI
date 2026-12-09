import { triStateGroupExample } from '../../lib/tri-state-group-example.js';

export default triStateGroupExample(
  {
    featureId: 'TRIS-A02-F05',
    title: 'Custom rollup',
    description: 'Switch between all-children and any-child selection rules.',
    expectedBehavior:
      'Switch between all-children and any-child selection rules.',
    controls: [
      {
        name: 'any',
        label: 'Check parent when any child is checked',
        type: 'checkbox',
        default: true,
      },
    ],
    api: [
      {
        kind: 'member',
        name: 'deriveStateFn',
        description:
          'Switch between all-children and any-child selection rules.',
      },
    ],
  },
  'default',
  (values) => ({
    deriveStateFn: (children) =>
      values.any && children.some((child) => child.state === 'checked')
        ? 'checked'
        : undefined,
  }),
);
