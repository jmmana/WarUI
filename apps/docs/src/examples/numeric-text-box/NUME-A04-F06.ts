import { warNumericTextBoxPropsExample } from '../../lib/numeric-text-box-props-example.js';

export default warNumericTextBoxPropsExample(
  'NUME-A04-F06',
  'Consistency with sibling fields',
  'The end value must be at least the start.',
  [
    ['label', 'End (needs a start field with id from)'],
    ['link', 'from'],
    ['depends-on', 'gte'],
    ['value', '5'],
  ],
  (field) => {
    queueMicrotask(() => {
      const from = field.ownerDocument.createElement('war-numeric-text-box');
      from.id = 'from';
      from.setAttribute('label', 'Start');
      from.setAttribute('value', '10');
      field.before(from);
    });
  },
);
