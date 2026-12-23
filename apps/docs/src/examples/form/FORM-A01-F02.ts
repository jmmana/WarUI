import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const group = (prefix: string, legend: string) => `<fieldset><legend>${legend}</legend>
${field(`a01f02-${prefix}-street`, 'Street', `${prefix}.street`)}
${field(`a01f02-${prefix}-city`, 'City', `${prefix}.city`)}
</fieldset>`;

const fields = `${group('billing', 'Billing address')}\n${group('shipping', 'Shipping address')}`;

const example: Example = {
  featureId: 'FORM-A01-F02',
  title: 'Reading and writing current values',
  description: 'getValues() and getValue(path) read the values; setValue(path, value) writes them.',
  expectedBehavior:
    'Copy fills the shipping address at once and is announced; with the toggle on, the copied fields become touched.',
  element: 'war-form',
  status: 'stable',
  controls: [{ name: 'markTouched', label: 'Mark copied fields touched', type: 'checkbox', default: false }],
  sources: demoSources(
    fields,
    "form.onValuesChange = (values) => console.log(values);\nawait form.setValue('shipping.city', form.getValue('billing.city'), { markTouched: true });\nawait form.getValues();",
  ),
  async render(target, values) {
    const markTouched = values['markTouched'] === true;
    await renderFormDemo(target, {
      fields,
      properties: { initialValues: { billing: { street: '12 Analytical Way', city: 'London' } } },
      actions: {
        'Copy billing to shipping': async (form, say) => {
          await form.batch(() => {
            for (const key of ['street', 'city'])
              void form.setValue(`shipping.${key}`, form.getValue(`billing.${key}`), { markTouched });
          });
          say('Shipping address copied');
        },
        'Read billing.city': (form, say) => say(`billing.city is ${String(form.getValue('billing.city'))}`),
      },
      panel: (form) => ({ values: form.formState.values, touched: form.touchedFields }),
    });
  },
};

export default example;
