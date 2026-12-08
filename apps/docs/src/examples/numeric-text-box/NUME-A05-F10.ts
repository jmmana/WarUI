import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A05-F10',
  'Server and client consistency',
  'A definition rebuilds the same field anywhere.',
  [
    ['label', 'From definition'],
    ['value', '3.5'],
  ],
  (field) => {
    (field as unknown as { fromDefinition(d: object): void }).fromDefinition({
      format: 'currency',
      currency: 'EUR',
      locale: 'de-DE',
      min: 0,
      value: 3.5,
    });
  },
);
