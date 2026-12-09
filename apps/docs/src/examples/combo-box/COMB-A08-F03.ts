import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A08-F03',
  'Multi-Select Value Serialization Strategies',
  'Submit with serialize-mode multiple, delimited or json and compare the form data.',
  [
    ['multiple', true],
    ['name', 'countries'],
  ],
  {
    form: true,
    setup: (box) => {
      box.values = ['Canada', 'Japan', 'Mexico'];
    },
    actions: ['multiple', 'delimited', 'json'].map(
      (mode) =>
        [
          mode,
          (box) => {
            box.serializeMode = mode as 'json';
            return { serializeMode: mode };
          },
        ] as const,
    ),
  },
);
