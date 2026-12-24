import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a05f01', 'Name', 'name')}
<div><label for="a05f01-mail">Email</label><input id="a05f01-mail" name="mail" type="email" aria-describedby="a05f01-hint" /> <small id="a05f01-hint">We send the receipt here.</small></div>
${field('a05f01-age', 'Age', 'age', 'inputmode="numeric"')}`;

const example: Example = {
  featureId: 'FORM-A05-F01',
  title: 'The message of a field',
  description:
    'An invalid field gets aria-invalid and a message under it, linked by aria-describedby beside the hints it had. The message starts with an icon read as "Error:", so colour is not the only cue.',
  expectedBehavior:
    'Leave Email empty and move on: the message appears under it. Type an address and it goes, with aria-invalid.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'required',
      label: 'Email required',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.validateOn = 'blur';\nform.fields = { mail: { rules: { required: true, email: true } } };",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        validateOn: 'blur',
        fields: {
          mail: {
            rules: { required: values['required'] !== false, email: true },
          },
        },
      },
      panel: (form) => form.getErrors(),
    });
  },
};

export default example;
