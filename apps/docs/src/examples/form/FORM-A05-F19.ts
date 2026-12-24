import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f19', 'Email', 'mail', 'type="email"')}
${field('a05f19-password', 'Password', 'password', 'type="password"')}
<button type="submit">Create account</button>`;

const example: Example = {
  featureId: 'FORM-A05-F19',
  title: 'Warnings that do not block',
  description:
    'A rule with severity warning says its message with the word Warning, linked to the field without aria-invalid. submitBlockingSeverities says what stops a submit, and errorSummary.includeWarnings lists warnings after the errors.',
  expectedBehavior:
    'A short password warns and can still be sent; a missing email cannot.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'block',
      label: 'Warnings block too',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'warnings',
      label: 'includeWarnings',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.fields = { password: { rules: { minLength: { value: 12, severity: 'warning' } } } };\nform.errorSummary = { includeWarnings: true };",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        errorSummary: { includeWarnings: values['warnings'] !== false },
        ...(values['block'] === true && {
          submitBlockingSeverities: ['error', 'warning'],
        }),
        fields: {
          mail: { rules: { required: true, email: true } },
          password: {
            rules: { minLength: { value: 12, severity: 'warning' } },
          },
        },
      },
      panel: (form) => form.getErrors(),
    });
  },
};

export default example;
