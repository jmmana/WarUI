import { formExample } from '../../lib/multi-select-form-example.js';

const selectors = {
  invalid: 'war-multi-select:invalid',
  'user-invalid': 'war-multi-select[data-user-invalid]',
};

export default formExample({
  id: 'MULT-A15-F13',
  title: 'Invalid State Styling Hooks',
  expected:
    'With user-invalid the border stays neutral on load and turns red after a blur; with invalid it is red at once.',
  markup: [['required', true], ['style', '--war-ms-error-color: #b00020']],
  setup({ doc, form, field, select, input, checkbox }) {
    const countries = field('Country');
    countries.required = true;
    countries.validateOn = 'blur';
    const style = doc.createElement('style');
    let selector: keyof typeof selectors = 'user-invalid';
    let color = '#b00020';
    const apply = () => {
      style.textContent = `${selectors[selector]}::part(base) { border: 2px solid ${color}; }
war-multi-select[data-pending]::part(base) { border-style: dashed; }`;
      countries.style.setProperty('--war-ms-error-color', color);
    };
    apply();
    select('selector', ['user-invalid', 'invalid'], (v) => ((selector = v as keyof typeof selectors), apply()));
    input('border colour', color, (v) => ((color = v), apply()), 'color');
    checkbox('show pending', false, (on) => {
      // A check that only ends when it is cancelled keeps the field pending.
      countries.asyncValidators = on ? [() => new Promise<null>(() => {})] : [];
      countries.value = on ? ['Japan'] : [];
    });
    form.append(style, countries);
  },
});
