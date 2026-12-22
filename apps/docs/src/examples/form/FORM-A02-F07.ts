import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div><label for="a02f07-when">Date</label><input id="a02f07-when" name="date" type="date" /></div>
<div><label for="a02f07-size">Size</label><select id="a02f07-size" name="size"><option value="">Choose</option><option>Small</option><option>Large</option></select></div>
<fieldset><legend>Plan</legend>
  <label><input type="radio" name="plan" value="free" /> Free</label>
  <label><input type="radio" name="plan" value="pro" /> Pro</label>
</fieldset>
<fieldset><legend>Topics</legend>
  <label><input type="checkbox" name="topics[]" value="rpa" /> Automation</label>
  <label><input type="checkbox" name="topics[]" value="ai" /> AI</label>
</fieldset>
${ACTIONS}`;

const example: Example = {
  featureId: 'FORM-A02-F07',
  title: 'Native input types',
  description:
    'Text, number, date, select, radios, one checkbox and several boxes with the same name each give the value of their kind.',
  expectedBehavior:
    'Each control shows up in the JSON below with its own type.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources('', fields, ''),
  async render(target, values) {
    void values;
    await renderForm(target, {
      fields,
      show: 'values',
    });
  },
};

export default example;
