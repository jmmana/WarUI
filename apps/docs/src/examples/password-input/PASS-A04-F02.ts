import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A04-F02',
  'Custom validators',
  'Validators return a message; this one rejects values containing the site name.',
  {
    properties: {
      validators: [
        (value) => (value.includes('warui') ? 'Do not use the site name' : ''),
      ],
    },
    attributes: [['revealable', true]],
    sample: 'warui-2026',
    setup: ({ field, button, log }) => {
      button('Validate', () =>
        log(field.checkValidity() ? 'Valid' : field.validationMessage),
      );
    },
  },
);
