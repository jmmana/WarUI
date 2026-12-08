import { warNumericTextBoxExample } from '../../lib/numeric-text-box-example.js';

export default warNumericTextBoxExample(
  'NUME-A07-F04',
  'Screen-reader announcements',
  'Each change is announced politely or assertively.',
  [
    ['label', 'Announced'],
    ['announce', true],
    ['announce-level', 'polite'],
    ['show-spinners', true],
    ['value', '1'],
  ],
);
