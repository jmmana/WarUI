import type { Example } from '../../lib/examples.js';
import { ACTIONS, formSources, renderForm } from '../../lib/form-example.js';

const fields = `<div><label for="a05f14-email">Email</label><input id="a05f14-email" name="email" type="email" /></div>
<div><label for="a05f14-sku">Product code</label><input id="a05f14-sku" name="items[0].sku" /></div>
${ACTIONS}`;

const example: Example = {
  featureId: 'FORM-A05-F14',
  title: 'Server errors on fields',
  description:
    'A submit handler returns or throws { errors } and each message goes to its field; messages without a field are shown for the form.',
  expectedBehavior:
    'Saving shows a busy button, then the server messages; editing a field clears its message.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: formSources(
    '',
    fields,
    "form.submitHandler = async (values, { signal }) => {\n  const answer = await fetch('/save', { method: 'POST', body: JSON.stringify(values), signal });\n  if (!answer.ok) throw await answer.json(); // { errors: { email: '…' } }\n};",
  ),
  async render(target, values) {
    void values;
    await renderForm(target, {
      fields,
      properties: {
        initialValues: { email: 'ada@example.com', items: [{ sku: 'X-1' }] },
        submitHandler: async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          return {
            errors: {
              email: 'This email is already registered.',
              'items[0].sku': 'Unknown product.',
            },
          };
        },
      },
    });
  },
};

export default example;
