import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div><label for="a01f01-name">Name</label><input id="a01f01-name" name="name" /></div>
<div><label for="a01f01-email">Email</label><input id="a01f01-email" name="email" type="email" /></div>
<label><input type="checkbox" name="newsletter" /> Send me the newsletter</label>
${ACTIONS}`;

const example: Example = {
  featureId: 'FORM-A01-F01',
  title: 'Initial values',
  description:
    'initialValues fills the fields by name and is the start that dirty state and reset compare with.',
  expectedBehavior:
    'The fields show the initial values; editing changes the JSON below and Reset puts them back.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources('', fields, "form.initialValues = { name: 'Ada Lovelace', email: 'ada@example.com', newsletter: true };"),
  async render(target, values) {
    void values;
    await renderForm(target, {
      fields,
      properties: { initialValues: { name: 'Ada Lovelace', email: 'ada@example.com', newsletter: true } },
      show: 'values',
    });
  },
};

export default example;
