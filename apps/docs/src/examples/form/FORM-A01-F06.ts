import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `<fieldset><legend>Customer</legend>
${field('a01f06-name', 'Name', 'customer.name')}
<fieldset><legend>Address</legend>
${field('a01f06-city', 'City', 'customer.address.city')}
${field('a01f06-file', 'File name (a key with a dot)', 'file\\.name')}
</fieldset>
</fieldset>`;

const example: Example = {
  featureId: 'FORM-A01-F06',
  title: 'Nested object paths',
  description:
    'Names like address.city nest the values, dirtyFields and touchedFields. Write a dot inside a key as \\. ; __proto__, constructor and prototype are rejected.',
  expectedBehavior:
    'Editing city changes only customer.address.city. Set meta.tags.primary creates the objects, or warns when creation is off.',
  element: 'war-form',
  status: 'stable',
  controls: [{ name: 'create', label: 'Create missing objects', type: 'checkbox', default: true }],
  sources: demoSources(
    fields,
    "form.missingPaths = 'warn';\nawait form.setValue('meta.tags.primary', 'vip');\nform.getValue('customer.address.city');",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { customer: { name: 'Ada', address: { city: 'London' } } },
        missingPaths: values['create'] === false ? 'warn' : 'create',
      },
      actions: {
        'Set meta.tags.primary': async (form, say) => {
          await form.setValue('meta.tags.primary', 'vip');
          say(form.getValue('meta.tags.primary') ? 'Written' : 'Not written: the parent is missing');
        },
      },
      panel: (form) => ({
        values: form.formState.values,
        dirtyFields: form.dirtyFields,
        touchedFields: form.touchedFields,
      }),
    });
  },
};

export default example;
