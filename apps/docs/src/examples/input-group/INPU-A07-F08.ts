import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A07-F08',
  'Tooltips and hover content',
  'The tooltip shows on hover and on keyboard focus.',
  {
    attributes: [
      ['label', 'IBAN'],
      ['tooltip', 'Up to 34 letters and digits'],
    ],
    setup: ({ g, button }) => {
      button('Focus the field', () => g.focus());
    },
    code: "button('Focus the field', () => g.focus());",
  },
);
