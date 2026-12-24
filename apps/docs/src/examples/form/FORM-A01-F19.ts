import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `${field('a01f19-name', 'Name', 'profile.name')}
${field('a01f19-city', 'City', 'profile.city')}
${field('a01f19-tag1', 'First tag', 'tags[0]')}
${field('a01f19-tag2', 'Second tag', 'tags[1]')}`;

const example: Example = {
  featureId: 'FORM-A01-F19',
  title: 'Changed values for partial saves',
  description:
    'getDirtyValues() returns only what changed, in the same shape; arrayPolicy gives a changed list whole or item by item.',
  expectedBehavior: 'The preview shows only the edited keys and is empty when nothing differs.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'arrayPolicy',
      label: 'Lists',
      type: 'select',
      default: 'whole',
      options: [
        { value: 'whole', label: 'whole' },
        { value: 'items', label: 'items' },
      ],
    },
  ],
  sources: demoSources(fields, "const patch = form.getDirtyValues({ arrayPolicy: 'items' });"),
  async render(target, values) {
    const arrayPolicy = values['arrayPolicy'] === 'items' ? 'items' : 'whole';
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { profile: { name: 'Ada', city: 'London' }, tags: ['math', 'code'] },
      },
      panel: (form) => form.getDirtyValues({ arrayPolicy }),
    });
    target.querySelector('pre')!.setAttribute('aria-label', 'PATCH payload preview');
  },
};

export default example;
