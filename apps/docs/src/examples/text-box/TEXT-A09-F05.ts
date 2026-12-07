import { textBoxExample } from '../../lib/text-box-example.js';

export default textBoxExample(
  'TEXT-A09-F05',
  'aria-invalid tied to validation',
  'Leave the field empty: border, icon and aria-invalid appear together.',
  { attributes: [['required', true]] },
);
