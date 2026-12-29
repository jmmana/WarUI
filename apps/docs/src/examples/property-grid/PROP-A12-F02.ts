import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  amount,
  check,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F02',
  title: 'min and max',
  description: 'Bounds of numbers and dates, inclusive or exclusive.',
  expectedBehavior: 'Values out of the range say which bound they break.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    amount('min', 'minimum of replicas', 1),
    amount('max', 'maximum of replicas', 50),
    check('exclusive', 'exclusive bounds'),
  ],
  sources: validationSources(
    '{ validation: {} } // descriptors: { replicas: { validation: { min: 1, max: 50 } } }',
  ),
  async render(target, values) {
    const exclusive = Boolean(values['exclusive']);
    const today = new Date(new Date().toDateString());
    await renderValidationGrid(target, {
      value: { replicas: 3, opacity: 0.5, start: today },
      descriptors: {
        replicas: {
          validation: {
            min: Number(values['min']),
            max: Number(values['max']),
            exclusiveMin: exclusive,
            exclusiveMax: exclusive,
          },
        },
        opacity: {
          validation: {
            min: 0,
            max: 1,
            exclusiveMin: true,
            exclusiveMax: true,
            epsilon: 1e-9,
          },
        },
        start: { validation: { min: today } },
      },
    });
  },
};

export default example;
