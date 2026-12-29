import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  amount,
  check,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F04',
  title: 'length',
  description: 'Length of texts and of collections, with a counter.',
  expectedBehavior:
    'The counter follows the typing; past the limit an error shows, or the input stops.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    amount('min', 'minLength', 0),
    amount('max', 'maxLength', 72),
    choice('mode', 'length mode', 'codeUnits', ['codeUnits', 'graphemes']),
    check('counter', 'show counter', true),
    check('hard', 'hard limit'),
  ],
  sources: validationSources("{ validation: { validationTrigger: 'change' } }"),
  async render(target, values) {
    await renderValidationGrid(target, {
      value: { summary: 'Fix login redirect', tags: ['backend'] },
      descriptors: {
        summary: {
          showLengthCounter: Boolean(values['counter']),
          validation: {
            minLength: Number(values['min']),
            maxLength: Number(values['max']),
            lengthMode: values['mode'] as 'graphemes',
            hardLimit: Boolean(values['hard']),
          },
        },
        tags: { validation: { minLength: 1, maxLength: 5 } },
      },
      options: { validation: { validationTrigger: 'change' } },
    });
  },
};

export default example;
