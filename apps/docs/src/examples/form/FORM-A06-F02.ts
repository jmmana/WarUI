import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div><label for="a06f02-first">First name</label><input id="a06f02-first" name="first" /></div>
<div><label for="a06f02-last">Last name</label><input id="a06f02-last" name="last" /></div>
<label><input type="checkbox" name="active" /> Active</label>
${ACTIONS}`;

const example: Example = {
  featureId: 'FORM-A06-F02',
  title: 'Horizontal layout',
  description:
    'layout="horizontal" puts labels beside their fields and stacks them again when the form is narrow.',
  expectedBehavior:
    'Above 32rem the labels sit in a column of their own.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources(' layout="horizontal"', fields, ''),
  async render(target, values) {
    void values;
    await renderForm(target, {
      fields,
      attributes: { 'layout': 'horizontal' },
    });
  },
};

export default example;
