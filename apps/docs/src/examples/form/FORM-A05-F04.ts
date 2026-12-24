import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f04', 'Password', 'password')}`;

const example: Example = {
  featureId: 'FORM-A05-F04',
  title: 'Several messages per field',
  description:
    'showAllErrors lists every message of a field; maxErrorsPerField cuts the list and says how many are left out; validatorPriority orders them by rule key.',
  expectedBehavior:
    'Type abc: the pattern message comes first. Each rule you meet takes out its item only.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'all',
      label: 'Messages shown',
      type: 'select',
      default: 'all',
      options: [
        { value: 'all', label: 'all' },
        { value: 'two', label: 'two' },
        { value: 'first', label: 'first' },
      ],
    },
  ],
  sources: demoSources(
    fields,
    "form.showAllErrors = true;\nform.maxErrorsPerField = 2;\nform.validatorPriority = ['pattern'];",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        validateOn: 'change',
        showAllErrors: values['all'] !== 'first',
        maxErrorsPerField: values['all'] === 'two' ? 2 : 0,
        validatorPriority: ['pattern'],
        fields: {
          password: {
            rules: { minLength: 8, pattern: '.*[0-9].*', email: true },
          },
        },
      },
      panel: (form) =>
        form.getFieldState('password').errors.map((result) => result.key),
    });
  },
};

export default example;
