import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F04',
  'Help text and messages',
  'Helper text gives way to the error text when invalid.',
  {
    attributes: [
      ['label', 'Password'],
      ['helper-text', 'At least 8 characters'],
      ['error-text', 'Too short'],
    ],
    setup: ({ g, button }) => {
      g.validators = { value: (v) => (v.length >= 8 ? '' : 'short') };
      button('Validate', () => g.validate());
    },
    code: "g.validators = { value: (v) => (v.length >= 8 ? '' : 'short') };\nbutton('Validate', () => g.validate());",
  },
);
