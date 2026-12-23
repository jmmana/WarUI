import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `<fieldset><legend>User</legend>
  ${field('a02f04-name', 'Name', 'user.name')}
  ${field('a02f04-city', 'City', 'user.address.city')}
  ${field('a02f04-third', 'Third field', 'user.address.zip')}
</fieldset>`;

const example: Example = {
  featureId: 'FORM-A02-F04',
  title: 'Nested paths',
  description:
    'A name such as user.address.city builds the objects on the way. createMissingContainers false writes nothing below a missing object, and a value is never replaced by an object.',
  expectedBehavior:
    'The tree grows as you type; getValues("user.address") gives that branch; a new path re-binds the third input.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'path',
      label: 'Path of the third input',
      type: 'text',
      default: 'user.address.zip',
    },
    {
      name: 'createMissingContainers',
      label: 'createMissingContainers',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.createMissingContainers = false;\nform.getValues('user.address'); // { city: '', zip: '' }",
  ),
  async render(target, values) {
    const path = String(values['path'] || 'user.address.zip');
    await renderFormDemo(target, {
      // Named before the form reads it, so no value is left at the old path.
      fields: fields.replace(
        'name="user.address.zip"',
        `name="${path.replace(/[^\w.[\]-]/g, '')}"`,
      ),
      properties: {
        createMissingContainers: values['createMissingContainers'] !== false,
      },
      actions: {
        'Read user.address': (form, say) =>
          say(JSON.stringify(form.getValues('user.address'))),
        'Write user.extra.note': (form) =>
          form.setValue('user.extra.note', 'x'),
      },
      panel: (form) => form.getValues(),
    });
  },
};

export default example;
