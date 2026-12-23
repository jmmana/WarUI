import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F06',
  title: 'Validation Trigger Timing',
  expected:
    'With validateOn "blur" no error shows while selecting; leaving the field shows it, then each change updates it.',
  markup: [['required', true], ['max-selected', '2'], ['validate-on', 'blur'], ['revalidate-on', 'change']],
  setup({ form, field, select, button, show }) {
    const roles = field('Countries');
    roles.required = true;
    roles.maxSelected = 2;
    roles.validateOn = 'blur';
    const modes = ['change', 'blur', 'submit'] as const;
    select('validateOn', ['blur', 'change', 'submit'], (v) => (roles.validateOn = v as (typeof modes)[number]));
    select('revalidateOn', [...modes], (v) => (roles.revalidateOn = v as (typeof modes)[number]));
    button('validate()', () => {
      const result = roles.validate();
      show({ valid: result.valid, errors: result.errors.map((e) => e.message) });
    });
    const submit = button('Submit', () => {}, 'submit');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      show('submitted');
    });
    form.append(roles, submit);
  },
});
