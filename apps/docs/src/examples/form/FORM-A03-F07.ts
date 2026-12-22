import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div><label for="a03f07-password">Password</label><input id="a03f07-password" name="password" type="password" required minlength="8" /></div>
<div><label for="a03f07-confirm">Repeat the password</label><input id="a03f07-confirm" name="confirm" type="password" required /></div>
${ACTIONS}`;

const example: Example = {
  featureId: 'FORM-A03-F07',
  title: 'Custom field rules',
  description:
    'A validator per path returns the message of an invalid value; one rule can compare two fields.',
  expectedBehavior:
    'Submitting with different passwords shows a message under the confirmation.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources('', fields, "form.validators = {\n  confirm: (value, { values }) =>\n    value === values.password ? undefined : 'The passwords do not match.',\n};"),
  async render(target, values) {
    void values;
    await renderForm(target, {
      fields,
      properties: {
        validators: {
          confirm: (value, { values }) =>
            value === values['password'] ? undefined : 'The passwords do not match.',
        },
      },
    });
  },
};

export default example;
