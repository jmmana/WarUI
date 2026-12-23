import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `<div><label for="a02f22-currency">Currency</label>
<select id="a02f22-currency" name="currency"><option value="">Choose</option><option>COP</option><option>EUR</option><option>USD</option></select>
<span data-loading role="status"></span></div>`;

const example: Example = {
  featureId: 'FORM-A02-F22',
  title: 'Async default values',
  description:
    'defaultValue may be a promise or a function. While it is on its way the field is disabled and aria-busy, isLoadingDefault is true and it does not count as dirty. A value written meanwhile wins; a failure or defaultTimeoutMs leaves the empty default with a warning; reset() reuses the answer.',
  expectedBehavior: 'The select shows the looked-up currency after the delay.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'latency',
      label: 'Latency (ms)',
      type: 'number',
      default: 800,
      min: 0,
      max: 5000,
    },
    {
      name: 'reject',
      label: 'Make the lookup fail',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'timeout',
      label: 'defaultTimeoutMs',
      type: 'number',
      default: 3000,
      min: 0,
    },
  ],
  sources: demoSources(
    fields,
    "form.defaultTimeoutMs = 3000;\nform.register('currency', { defaultValue: () => lookUpCurrency() });\nform.getFieldState('currency').isLoadingDefault;",
  ),
  async render(target, values) {
    const latency = Number(values['latency'] ?? 800);
    const lookUp = () =>
      new Promise<string>((resolve, reject) =>
        setTimeout(
          () =>
            values['reject'] === true
              ? reject(new Error('no answer'))
              : resolve('COP'),
          latency,
        ),
      );
    await renderFormDemo(target, {
      fields,
      properties: { defaultTimeoutMs: Number(values['timeout'] ?? 3000) },
      actions: {
        'Choose EUR': (form) => form.setValue('currency', 'EUR'),
        Reset: (form) => form.reset(),
      },
      panel: (form) => ({
        value: form.getValue('currency'),
        isLoadingDefault: form.getFieldState('currency').isLoadingDefault,
        isDirty: form.getFieldState('currency').dirty,
      }),
      setup: (form) => {
        const status = form.querySelector('[data-loading]')!;
        form.subscribeField(
          'currency',
          ({ isLoadingDefault }) => {
            status.textContent = isLoadingDefault ? 'Looking up…' : 'Ready';
            target.querySelector('pre')!.textContent = JSON.stringify(
              {
                value: form.getValue('currency'),
                isLoadingDefault,
                isDirty: form.getFieldState('currency').dirty,
              },
              null,
              2,
            );
          },
          { slices: ['isLoadingDefault', 'value'] },
        );
        form.register('currency', { defaultValue: lookUp });
      },
    });
  },
};

export default example;
