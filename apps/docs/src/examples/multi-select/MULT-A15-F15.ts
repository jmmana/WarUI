import { formExample } from '../../lib/multi-select-form-example.js';

const plans: Record<string, number> = { Basic: 1, Pro: 3, Max: Infinity };

export default formExample({
  id: 'MULT-A15-F15',
  title: 'Cross-Field Validation',
  expected:
    'Changing the plan from Pro to Basic with 3 add-ons shows "Basic plan allows 1 add-on." once the field has been touched.',
  markup: [['name', 'addons']],
  setup({ doc, form, field, button, show }) {
    for (const plan of Object.keys(plans)) {
      const label = doc.createElement('label');
      const radio = doc.createElement('input');
      radio.type = 'radio';
      radio.name = 'plan';
      radio.value = plan;
      radio.checked = plan === 'Pro';
      label.append(radio, ` ${plan}`);
      form.append(label);
    }
    const addons = field('Add-ons', ['Backup', 'Domain', 'Support', 'Analytics']);
    addons.name = 'addons';
    addons.validateDeps = ['plan'];
    addons.validators = [
      (values, context) => {
        const plan = String(context.form?.['plan'] ?? 'Pro');
        const limit = plans[plan] ?? 0;
        return values.length > limit
          ? { key: 'plan', message: `${plan} plan allows ${limit} add-on${limit === 1 ? '' : 's'}.` }
          : null;
      },
    ];
    addons.value = ['Backup', 'Domain', 'Support'];
    const submit = button('Submit', () => {}, 'submit');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      show('submitted');
    });
    form.append(addons, submit);
  },
});
