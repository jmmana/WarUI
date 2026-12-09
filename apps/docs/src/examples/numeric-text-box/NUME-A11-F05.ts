import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A11-F05',
  'Many instances on one page',
  'Forty fields share one set of observers.',
  [
    ['label', 'Field 1'],
    ['value', '1'],
  ],
  (field) => {
    queueMicrotask(() => {
      for (let n = 2; n <= 40; n++) {
        const other = field.ownerDocument.createElement('war-numeric-text-box');
        other.setAttribute('label', `Field ${n}`);
        other.setAttribute('value', String(n));
        field.after(other);
      }
    });
  },
);
