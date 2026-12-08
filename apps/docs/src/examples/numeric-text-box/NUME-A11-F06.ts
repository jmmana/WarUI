import { warNumericTextBoxDemo } from '../../lib/numeric-text-box-demo.js';

export default warNumericTextBoxDemo(
  'NUME-A11-F06',
  'Lazy loading of features',
  'The expression engine loads only once expressions are enabled.',
  {
    fields: [[['label', 'Expression (type 2*3)']]],
    actions: [
      [
        'Enable expressions',
        (f) => {
          f[0]!.allowExpressions = true;
        },
      ],
    ],
    readout: (f) => `expression engine loaded: ${f[0]!.featuresLoaded}`,
  },
);
