import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A05-F06',
  'Linked calculations',
  'The total follows quantity and price.',
  [
    ['label', 'Total = qty * price'],
    ['formula', 'qty * price'],
    ['linked-fields', 'qty, price'],
    ['readonly', true],
  ],
  (field) => {
    queueMicrotask(() => {
      for (const [id, value] of [
        ['qty', '4'],
        ['price', '2.5'],
      ] as const) {
        const other = field.ownerDocument.createElement('war-numeric-text-box');
        other.id = id;
        other.setAttribute('label', id);
        other.setAttribute('value', value);
        field.before(other);
      }
    });
  },
);
