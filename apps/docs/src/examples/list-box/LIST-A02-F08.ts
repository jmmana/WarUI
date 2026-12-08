import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A02-F08',
  'Selection limits and rules',
  'Minimum, maximum and custom rules block or flag a selection.',
  {
    attributes: [
      ['label', 'Two or three, not both pome'],
      ['multiple', true],
      ['min-selected', '2'],
      ['max-selected', '3'],
    ],
    setup: ({ s, log, button }) => {
      s.selectionRule = (value) =>
        value.includes('apple') && value.includes('pear')
          ? 'Choose only one pome fruit.'
          : null;
      button('Check validity', () => log(s.checkValidity()));
    },
    code: "s.selectionRule = (value) => (value.includes('apple') && value.includes('pear') ? 'Choose only one pome fruit.' : null);\nbutton('Check validity', () => log(s.checkValidity()));",
  },
);
