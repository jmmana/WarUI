import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A06-F06',
  'State attributes for styling',
  'The host carries data-filled, data-revealed, data-invalid, data-locked and data-strength.',
  {
    attributes: [
      ['revealable', true],
      ['minlength', '8'],
    ],
    sample: 'abc',
    setup: ({ field, button, log }) => {
      button('Read state attributes', () =>
        log(
          field
            .getAttributeNames()
            .filter((name) => name.startsWith('data-'))
            .join(' '),
        ),
      );
    },
  },
);
