import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `<fieldset aria-controls="a01f23-extra"><legend>Account type</legend>
<label><input type="radio" name="type" value="individual" /> Individual</label>
<label><input type="radio" name="type" value="company" /> Company</label>
</fieldset>
<div id="a01f23-extra"></div>`;

const COMPANY = field('a01f23-company', 'Company name', 'company');

const example: Example = {
  featureId: 'FORM-A01-F23',
  title: 'Values of fields that leave the form',
  description:
    'keepValuesOnUnmount (true by default) keeps the value of a field taken off the page; false removes it with its touched flag. fields[path].keepValueOnUnmount overrides it and unregister(path) removes one by hand.',
  expectedBehavior:
    'With keep on, the company survives choosing Individual and back. With keep off it is removed, and comes back with its starting value.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'keep',
      label: 'keepValuesOnUnmount',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.keepValuesOnUnmount = false;\nform.fields = { company: { keepValueOnUnmount: true } };\nawait form.unregister('company');",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { type: 'company', company: 'Analytical Engines' },
        keepValuesOnUnmount: values['keep'] !== false,
      },
      panel: (form) => ({
        values: form.formState.values,
        isDirty: form.isDirty,
      }),
      setup: (form) => {
        const extra = form.querySelector('#a01f23-extra')!;
        extra.innerHTML = COMPANY;
        form.addEventListener('change', (event) => {
          const { name, value } = event.target as HTMLInputElement;
          if (name === 'type')
            extra.innerHTML = value === 'company' ? COMPANY : '';
        });
      },
    });
  },
};

export default example;
