import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `<fieldset><legend>Address</legend>
${field('a01f09-city', 'City', 'address.city')}
${field('a01f09-zip', 'Postal code', 'address.zip')}
</fieldset>
<fieldset><legend>Contact</legend>
${field('a01f09-email', 'Email', 'contact.email')}
</fieldset>`;

const example: Example = {
  featureId: 'FORM-A01-F09',
  title: 'Partial reset of fields and subtrees',
  description:
    'resetField(path) sets one field or a whole section back; keepTouched and keepError keep those marks.',
  expectedBehavior: 'Only the chosen part reverts; the rest stays as typed.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'path',
      label: 'Path to revert',
      type: 'select',
      default: 'address',
      options: ['address', 'address.city', 'contact'].map((value) => ({ value, label: value })),
    },
    { name: 'keepTouched', label: 'Keep touched', type: 'checkbox', default: false },
    { name: 'keepError', label: 'Keep messages', type: 'checkbox', default: false },
  ],
  sources: demoSources(fields, "await form.resetField('address', { keepTouched: true, keepError: true });"),
  async render(target, values) {
    const path = String(values['path'] ?? 'address');
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { address: { city: 'London', zip: 'N1' }, contact: { email: 'ada@example.com' } },
      },
      actions: {
        [`Revert ${path}`]: async (form, say) => {
          await form.resetField(path, {
            keepTouched: values['keepTouched'] === true,
            keepError: values['keepError'] === true,
          });
          say(`${path} reverted`);
        },
      },
      panel: (form) => ({
        values: form.formState.values,
        isDirty: form.isDirty,
        touched: form.touchedFields,
      }),
    });
  },
};

export default example;
