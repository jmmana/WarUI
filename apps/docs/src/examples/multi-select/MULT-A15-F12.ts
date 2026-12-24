import { formExample } from '../../lib/multi-select-form-example.js';

export default formExample({
  id: 'MULT-A15-F12',
  title: 'Constraint Validation API Compliance',
  expected:
    'The buttons log the results and the ValidityState. reportValidity shows the error and focuses the field; a custom message holds it invalid until emptied.',
  markup: [['name', 'countries'], ['required', true]],
  setup({ form, field, button, input, show }) {
    const countries = field('Country');
    countries.name = 'countries';
    countries.required = true;
    const log = (call: string, result: boolean) => {
      const flags: Record<string, boolean> = {};
      for (const key in countries.validity)
        flags[key] = (countries.validity as unknown as Record<string, boolean>)[key]!;
      show({
        [call]: result,
        validationMessage: countries.validationMessage,
        inFormElements: Array.from(form.elements).includes(countries),
        validity: flags,
      });
    };
    button('checkValidity()', () => log('checkValidity', countries.checkValidity()));
    button('reportValidity()', () => log('reportValidity', countries.reportValidity()));
    input('setCustomValidity', '', (v) => countries.setCustomValidity(v));
    button('form.checkValidity()', () => log('form', form.checkValidity()));
    form.append(countries);
  },
});
