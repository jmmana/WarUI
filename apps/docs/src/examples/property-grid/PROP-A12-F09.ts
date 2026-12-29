import type { Example } from '../../lib/examples.js';
import {
  renderValidationGrid,
  validationSources,
  addButton,
  choice,
} from '../../lib/property-grid-validation-example.js';

const example: Example = {
  featureId: 'PROP-A12-F09',
  title: 'display gating',
  description: 'Errors wait until the user visits a field or saves.',
  expectedBehavior:
    'Validity is right in every mode; Save shows all errors and Reset hides them.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    choice('when', 'show errors when', 'touched', [
      'always',
      'touched',
      'dirty',
      'submitted',
    ]),
  ],
  sources: validationSources("{ validation: { showErrorsWhen: 'touched' } }"),
  async render(target, values) {
    const required = { validation: { required: true } };
    const { api, log } = await renderValidationGrid(target, {
      value: { name: '', owner: '', region: '', team: '' },
      descriptors: {
        name: required,
        owner: required,
        region: required,
        team: required,
      },
      options: { validation: { showErrorsWhen: values['when'] as 'touched' } },
    });
    const say = () => {
      const state = api.getValidationState();
      log(
        `valid: ${state.valid}, errors: ${state.errorCount}, hidden: ${state.hiddenCount}`,
      );
    };
    addButton(target, 'Save', () => api.validate().then(say));
    addButton(target, 'Reset state', () => api.resetValidationState());
    addButton(target, 'Touch all', () => api.markAllTouched());
  },
};

export default example;
