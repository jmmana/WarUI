import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  addButton,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F13',
  title: 'cross-property rules',
  description:
    'Rules over several properties. Words should name the other field.',
  expectedBehavior: 'Both fields show the error until the relation holds.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('targets', 'error target', 'all', ['first', 'last', 'all']),
    check('highlight', 'highlight dependency on hover', true),
  ],
  sources: validationSources(
    "{ validation: { crossPropertyRules: [{ dependsOn: ['min', 'max'], validate }] } }",
  ),
  async render(target, values) {
    const value = { min: 2, max: 5 };
    const { api } = await renderValidationGrid(target, {
      value,
      descriptors: {},
      options: {
        validation: {
          highlightDependencies: Boolean(values['highlight']),
          crossPropertyRules: [
            {
              dependsOn: ['min', 'max'],
              targets: values['targets'] as 'all',
              validate: (object: { min: number; max: number }) =>
                object.min > object.max
                  ? 'Min instances must be at most Max instances.'
                  : null,
            },
          ],
        },
      },
    });
    addButton(target, 'Swap values', async () => {
      const { min, max } = value;
      await api.setValue('min', max);
      await api.setValue('max', min);
    });
  },
};

export default example;
