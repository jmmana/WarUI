import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = field('a02f03-country', 'Country', 'country');

const example: Example = {
  featureId: 'FORM-A02-F03',
  title: 'Default values and precedence',
  description:
    'defaultValues belongs to the form and defaultValue to a field; defaultPrecedence says which wins. getDefaultValue() answers the resolved one, and dirty state and reset() use it. undefined counts as absent; null is a value.',
  expectedBehavior:
    'The input shows the winning default; the panel says which source it was; Reset brings it back.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'precedence',
      label: 'defaultPrecedence',
      type: 'select',
      default: 'form-first',
      options: ['form-first', 'field-first'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'hasForm',
      label: 'Form default FR',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'hasField',
      label: 'Field default DE',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.defaultValues = { country: 'FR' };\nform.defaultPrecedence = 'field-first';\nform.register('country', { defaultValue: 'DE' });\nform.getDefaultValue('country'); // 'DE'",
  ),
  async render(target, values) {
    const hasForm = values['hasForm'] !== false;
    const hasField = values['hasField'] !== false;
    const isFieldFirst = values['precedence'] === 'field-first';
    const winner =
      hasField && (isFieldFirst || !hasForm)
        ? 'the field default'
        : hasForm
          ? 'the form default'
          : 'neither: an empty text';
    await renderFormDemo(target, {
      fields,
      properties: {
        defaultPrecedence: isFieldFirst ? 'field-first' : 'form-first',
        ...(hasForm && { defaultValues: { country: 'FR' } }),
        ...(hasField && { fields: { country: { defaultValue: 'DE' } } }),
      },
      actions: { Reset: (form) => form.reset() },
      panel: (form) => ({
        value: form.getValue('country'),
        defaultValue: form.getDefaultValue('country'),
        source: winner,
        isDirty: form.isDirty,
      }),
    });
  },
};

export default example;
