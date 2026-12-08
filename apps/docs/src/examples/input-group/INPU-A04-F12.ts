import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F12',
  'Auto-focus and focus control',
  'Focus goes to a chosen part or to the first error.',
  {
    attributes: [
      ['label', 'Sign in'],
      ['focus-on-error', true],
    ],
    setup: ({ g, button }) => {
      g.inputs = [
        { name: 'user', placeholder: 'User', required: true },
        {
          name: 'pass',
          placeholder: 'Password',
          type: 'password',
          required: true,
        },
      ];
      button('focusPart("pass")', () => g.focusPart('pass'));
      button('Validate', () => g.validate());
    },
    code: "g.inputs = [{ name: 'user', placeholder: 'User', required: true }, { name: 'pass', placeholder: 'Password', type: 'password', required: true }];\nbutton('focusPart(\"pass\")', () => g.focusPart('pass'));\nbutton('Validate', () => g.validate());",
  },
);
