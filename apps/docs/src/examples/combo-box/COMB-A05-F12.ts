import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A05-F12',
  'Tag validation',
  'Tags must be e-mail addresses; others are rejected with a message.',
  [
    ['multiple', true],
    ['creatable', true],
    ['label', 'Recipients'],
  ],
  {
    options: [],
    setup: (box) => {
      box.validateTag = (text) =>
        /^[^@ ]+@[^@ ]+$/.test(text)
          ? null
          : `${text} is not an e-mail address`;
    },
  },
);
