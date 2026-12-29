import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  check,
  choice,
  field,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F01',
  title: 'required property',
  description: 'A property that must be filled.',
  expectedBehavior:
    'Clearing Name shows "Name is required." and typing removes it.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    check('required', 'Name is required', true),
    choice('indicator', 'indicator', 'asterisk', ['asterisk', 'text', 'none']),
    check('spaces', 'spaces count as empty'),
    field('message', 'own message', ''),
  ],
  sources: validationSources(
    "{ validation: { requiredIndicator: 'asterisk', revalidateTrigger: 'change' } }",
  ),
  async render(target, values) {
    await renderValidationGrid(target, {
      value: { name: 'api-gateway', description: '', port: 8080 },
      descriptors: {
        name: {
          validation: {
            required: Boolean(values['required']),
            ...(values['message'] && {
              requiredMessage: String(values['message']),
            }),
            ...(values['spaces'] && { emptyValues: ['whitespace'] }),
          },
        },
      },
      options: {
        validation: {
          requiredIndicator: values['indicator'] as 'asterisk',
          revalidateTrigger: 'change',
        },
      },
    });
  },
};

export default example;
