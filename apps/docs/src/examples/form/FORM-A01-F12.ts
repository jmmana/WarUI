import type { Example } from '../../lib/examples.js';
import { demoSources, field, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `${field('a01f12-country', 'Country', 'country')}
${field('a01f12-region', 'Region', 'region')}
${field('a01f12-currency', 'Currency', 'currency')}`;

const example: Example = {
  featureId: 'FORM-A01-F12',
  title: 'Batched updates and transactions',
  description:
    'batch(fn) groups writes: one notification, nothing half done is seen, and a throw undoes them. fn must be synchronous.',
  expectedBehavior: 'Choosing a country counts 1 with batch and 3 without it.',
  element: 'war-form',
  status: 'stable',
  controls: [{ name: 'batch', label: 'Use batch', type: 'checkbox', default: true }],
  sources: demoSources(
    fields,
    "await form.batch(() => {\n  form.setValue('country', 'Colombia');\n  form.setValue('region', 'Antioquia');\n  form.setValue('currency', 'COP');\n});",
  ),
  async render(target, values) {
    let count = 0;
    await renderFormDemo(target, {
      fields,
      actions: {
        'Choose Colombia': (form) => {
          const write = () => {
            void form.setValue('country', 'Colombia');
            void form.setValue('region', 'Antioquia');
            void form.setValue('currency', 'COP');
          };
          return values['batch'] === false ? write() : form.batch(write);
        },
        'Reset counter': async (form) => {
          await form.reset();
          count = 0;
        },
      },
      panel: () => ({ notifications: count }),
      setup: (form) => void form.subscribe(() => count++),
    });
  },
};

export default example;
