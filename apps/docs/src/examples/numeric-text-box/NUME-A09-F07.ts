import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A09-F07',
  'Plural-aware messages',
  'The unit label follows the plural rules.',
  [
    ['label', 'Items'],
    ['locale', 'en'],
    ['message-format', '{value} {n, plural, one {item} other {items}}'],
    ['value', '1'],
    ['show-spinners', true],
  ],
);
