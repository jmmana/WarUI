import type { Example } from '../../lib/examples.js';
import { wait } from '../../lib/form-async-example.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `<fieldset data-war-group="account"><legend>Step 1 of 2: account</legend>
${field('a03f25-user', 'User name', 'user')}
${field('a03f25-mail', 'Email', 'email')}
</fieldset>
<fieldset data-war-group="address" hidden><legend>Step 2 of 2: address</legend>
${field('a03f25-city', 'City', 'city')}
</fieldset>`;

const example: Example = {
  featureId: 'FORM-A03-F25',
  title: 'Checks asked for by code',
  description:
    'validate(), validateField(name) and validateGroup(name) answer a promise of { valid, errors, warnings, infos }; { showErrors: false } computes without showing, { skipAsync: true } leaves the server out and { focus: true } goes to the first error. resetValidation(names) takes back messages, touched state and runs, keeping the values, and markAllTouched() counts every field as left. A wizard calls validateGroup(step) on Next and moves on only when valid is true.',
  expectedBehavior:
    'Each button prints what it was answered; Next opens step 2 once step 1 is valid.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'show', label: 'showErrors', type: 'checkbox', default: true },
    { name: 'skip', label: 'skipAsync', type: 'checkbox', default: false },
  ],
  sources: demoSources(
    fields,
    "next.onclick = async () => {\n  if ((await form.validateGroup('account')).valid) showStepTwo();\n};",
  ),
  async render(target, values) {
    const options = {
      showErrors: values['show'] !== false,
      skipAsync: values['skip'] === true,
    };
    const print = (name: string, result: unknown) => {
      target.querySelector('[data-result]')!.textContent =
        `${name}: ${JSON.stringify(result)}`;
    };
    await renderFormDemo(target, {
      fields,
      properties: {
        groups: { account: {}, address: {} },
        fields: {
          user: { rules: { required: true } },
          email: { rules: { required: true, email: true } },
          city: { rules: { required: true } },
        },
        asyncValidators: {
          user: async (value) => {
            await wait(300);
            return value === 'admin' ? 'That name is taken.' : null;
          },
        },
      },
      actions: {
        Next: async (form) => {
          const report = await form.validateGroup('account', options);
          print('validateGroup', report);
          if (!report.valid) return;
          const [one, two] = form.querySelectorAll('fieldset');
          one!.hidden = true;
          two!.hidden = false;
        },
        validate: async (form) =>
          print('validate', await form.validate(options)),
        'validateField user': async (form) =>
          print('validateField', await form.validateField('user', options)),
        resetValidation: async (form) =>
          print('resetValidation', await form.resetValidation()),
        markAllTouched: async (form) =>
          print('markAllTouched', await form.markAllTouched()),
      },
      panel: (element) => ({ touched: element.getFieldState('user').touched }),
    });
    const console = target.ownerDocument.createElement('pre');
    console.dataset['result'] = '';
    console.setAttribute('aria-label', 'Result');
    console.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere';
    target.append(console);
  },
};

export default example;
