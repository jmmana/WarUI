import type { Example } from './examples.js';
import { demoSources, field, renderFormDemo } from './form-model-example.js';

const group = (prefix: string, legend: string) => `<fieldset><legend>${legend}</legend>
${field(`a01f02-${prefix}-street`, 'Street', `${prefix}.street`)}
${field(`a01f02-${prefix}-city`, 'City', `${prefix}.city`)}
</fieldset>`;

const fields = `${group('billing', 'Billing address')}\n${group('shipping', 'Shipping address')}`;

/** The demo, waiting for its function to be complete before it is an example. */
const demo: Pick<Example, 'controls' | 'sources' | 'render'> = {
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

export default demo;
