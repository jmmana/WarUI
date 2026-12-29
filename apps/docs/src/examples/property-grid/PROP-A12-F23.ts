import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F23',
  title: 'nested and collections',
  description:
    'Results by path, counts on closed parents and unique keys. Deep objects are cut at maxDepth.',
  expectedBehavior:
    'The closed list shows its errors; removing an item moves the paths.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('bubble', 'bubble to parent', 'badge', ['badge', 'icon', 'none']),
    check('unique', 'unique by key', true),
  ],
  sources: validationSources(
    "{ validation: { errorBubbling: 'badge' } } // { env: { validation: { unique: 'key' } } }",
  ),
  async render(target, values) {
    await renderValidationGrid(target, {
      value: {
        image: { resources: { cpu: 0 } },
        env: [{ key: 'PATH' }, { key: 'PATH' }],
      },
      descriptors: {
        image: {
          properties: {
            resources: { properties: { cpu: { validation: { min: 1 } } } },
          },
        },
        env: {
          validation: {
            unique: Boolean(values['unique']) && 'key',
            minLength: 1,
          },
          itemValidation: {
            validators: [
              (item: { key: string }) => (item.key ? null : 'A key is needed.'),
            ],
          },
        },
      },
      options: { validation: { errorBubbling: values['bubble'] as 'badge' } },
    });
  },
};

export default example;
