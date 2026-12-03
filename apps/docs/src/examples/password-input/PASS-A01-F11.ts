import { check } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F11',
  'Caps Lock warning',
  'Turn on Caps Lock and press a key in the field to show the warning. Press Escape to dismiss it.',
  [check('warning', 'Caps Lock warning', true)],
  [['caps-lock-warning', true]],
  (values) => (values.warning ? [['caps-lock-warning', true]] : []),
);
