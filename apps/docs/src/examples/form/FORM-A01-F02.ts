import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const group = (
  prefix: string,
  legend: string,
) => `<fieldset><legend>${legend}</legend>
${field(`a01f02-${prefix}-street`, 'Street', `${prefix}.street`)}
${field(`a01f02-${prefix}-city`, 'City', `${prefix}.city`)}
</fieldset>`;

const fields = `${group('billing', 'Billing address')}
${group('shipping', 'Shipping address')}
<div><label for="a01f02-path">Path to read</label><input id="a01f02-path" data-path value="billing.city" /></div>`;

const example: Example = {
  featureId: 'FORM-A01-F02',
  title: 'Reading and writing current values',
  description:
    'getValues() and getValue(path) read at once; setValue(path, value, { markTouched }) updates the field and the values. Before the form code arrives, reads answer with the starting values.',
  expectedBehavior:
    'Copy fills the shipping fields, updates the panel and is announced. Reading a path shows its value, undefined when there is none.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'markTouched',
      label: 'Mark copied fields touched',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "form.onValuesChange = (values) => console.log(values);\nform.setValue('shipping.city', form.getValue('billing.city'), { markTouched: true });\nform.getValues(); // already holds the new city",
  ),
  async render(target, values) {
    const markTouched = values['markTouched'] === true;
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: {
          billing: { street: '12 Analytical Way', city: 'London' },
        },
      },
      actions: {
        'Copy billing to shipping': async (form, say) => {
          await form.batch(() => {
            for (const key of ['street', 'city'])
              void form.setValue(
                `shipping.${key}`,
                form.getValue(`billing.${key}`),
                { markTouched },
              );
          });
          say('Shipping address copied');
        },
        'Read value at path': (form, say) => {
          const path =
            form.querySelector<HTMLInputElement>('[data-path]')!.value;
          say(
            `${path} is ${JSON.stringify(form.getValue(path)) ?? 'undefined'}`,
          );
        },
      },
      panel: (form) => ({
        values: form.getValues(),
        touched: form.touchedFields,
      }),
    });
  },
};

export default example;
