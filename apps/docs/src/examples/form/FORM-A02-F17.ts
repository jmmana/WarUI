import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `<fieldset><legend>Billing</legend>
  ${field('a02f17-billing', 'Billing city', 'billing.city')}
</fieldset>
<fieldset><legend>Shipping</legend>
  ${field('a02f17-shipping', 'Shipping city', 'shipping.city', 'required')}
</fieldset>`;

const OPTIONS = ['shouldDirty', 'shouldTouch', 'shouldValidate'] as const;

const example: Example = {
  featureId: 'FORM-A02-F17',
  title: 'Writing values from code',
  description:
    'setValue(path, value, { shouldDirty, shouldTouch, shouldValidate }), getValue, clearField and resetField(path, { defaultValue }). Writing never moves focus and never marks touched unless asked.',
  expectedBehavior:
    'Copy marks the flags that the options ask for; resetting with a new default moves the start too.',
  element: 'war-form',
  status: 'stable',
  controls: OPTIONS.map((name) => ({
    name,
    label: name,
    type: 'checkbox' as const,
    default: name === 'shouldDirty',
  })),
  sources: demoSources(
    fields,
    "form.setValue('shipping', form.getValue('billing'), { shouldTouch: false });\nform.resetField('shipping.city', { defaultValue: 'Cali' });\nform.clearField('shipping');",
  ),
  async render(target, values) {
    const options = Object.fromEntries(
      OPTIONS.map((name) => [
        name,
        (values[name] ?? name === 'shouldDirty') === true,
      ]),
    );
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: {
          billing: { city: 'Medellín' },
          shipping: { city: '' },
        },
      },
      actions: {
        'Copy billing to shipping': (form) =>
          form.setValue('shipping', form.getValue('billing'), options),
        'Reset shipping to Cali': (form) =>
          form.resetField('shipping.city', { defaultValue: 'Cali' }),
        'Clear shipping': (form) => form.clearField('shipping', options),
      },
      panel: (form) => ({
        values: form.getValues(),
        dirty: form.dirtyFields,
        touched: form.touchedFields,
        errors: form.getErrors(),
      }),
    });
  },
};

export default example;
