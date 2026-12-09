import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F10',
  'Asynchronous Validators with Pending State',
  'An asynchronous validator shows a pending state before its verdict.',
  [['validate-on', 'change']],
  {
    setup: (box) => {
      box.validator = (value) =>
        new Promise((done) =>
          setTimeout(
            () => done(value === 'Canada' ? 'Canada is full.' : null),
            800,
          ),
        );
    },
  },
);
