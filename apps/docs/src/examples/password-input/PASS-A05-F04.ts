import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A05-F04',
  'Screen-reader announcements',
  'A polite live region announces strength and generation.',
  {
    attributes: [
      ['strength-meter', true],
      ['generator', 'password'],
    ],
    setup: ({ field, button, log }) => {
      button('Read announcement', () =>
        log(
          field.shadowRoot?.querySelector('[part=announcer]')?.textContent ??
            '',
        ),
      );
    },
  },
);
