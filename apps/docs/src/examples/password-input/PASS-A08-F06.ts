import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A08-F06',
  'Forms and state integration',
  'Form data, reset and disabled fieldsets follow native rules.',
  {
    attributes: [
      ['name', 'password'],
      ['required', true],
    ],
    setup: ({ field, target, button, log }) => {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const set = doc.createElement('fieldset');
      field.replaceWith(form);
      set.append(field);
      form.append(set);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        log(`FormData has password: ${new FormData(form).has('password')}`);
      });
      button('Submit', () => form.requestSubmit());
      button('Reset', () => form.reset());
      button('Toggle fieldset', () => (set.disabled = !set.disabled));
    },
  },
);
