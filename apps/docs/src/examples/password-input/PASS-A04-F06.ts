import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A04-F06',
  'Value handling in memory',
  'wipe-on-submit empties the field after its form submits; the value is never an attribute.',
  {
    attributes: [
      ['name', 'password'],
      ['wipe-on-submit', true],
    ],
    sample: 'demo-only-value',
    setup: ({ field, target, button, log }) => {
      const form = target.ownerDocument.createElement('form');
      field.replaceWith(form);
      form.append(field);
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        log(
          `Submitted. value attribute present: ${field.hasAttribute('value')}`,
        );
      });
      button('Submit', () => form.requestSubmit());
    },
  },
);
