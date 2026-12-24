import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f13', 'Name', 'name')}
${field('a05f13-mail', 'Mail', 'mail', 'type="email"')}`;

const example: Example = {
  featureId: 'FORM-A05-F13',
  title: 'Messages set by code',
  description:
    'setFieldError, clearFieldError, clearErrors, getErrors and hasErrors; war-form-errors-change fires once per batch with a frozen copy.',
  expectedBehavior:
    'Set puts Taken on Name; a path the form has not says it of the whole form; Clear takes it off.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: demoSources(
    fields,
    "form.setFieldError('name', 'Taken');\nform.hasErrors('name');\nform.clearFieldError('name');",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: { errorSummary: true },
      panel: (form) => ({ errors: form.getErrors(), has: form.hasErrors() }),
      actions: {
        Set: (form) => form.setFieldError('name', 'Taken'),
        Unknown: (form) => form.setFieldError('nowhere', 'Lost'),
        Clear: (form) => form.clearFieldError('name'),
        'Clear all': (form) => form.clearErrors(),
      },
    });
  },
};

export default example;
