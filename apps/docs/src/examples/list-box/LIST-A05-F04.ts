import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F04',
  'Validation and required state',
  'Required and custom rules show errors.',
  {
    attributes: [
      ['label', 'Required'],
      ['required', true],
      ['allow-deselect', true],
    ],
    setup: ({ s, log, button }) => {
      s.validate = (value) =>
        value.includes('banana') ? 'Bananas are sold out.' : null;
      button('checkValidity()', () => log(s.checkValidity()));
    },
    code: "s.validate = (value) => (value.includes('banana') ? 'Bananas are sold out.' : null);\nbutton('checkValidity()', () => log(s.checkValidity()));",
  },
);
