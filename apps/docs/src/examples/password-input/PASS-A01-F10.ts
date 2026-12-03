import { check } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F10',
  'Clear button',
  'Type a sample to display the clear button. Activating it empties and focuses the input.',
  [check('clear', 'Clear button', true)],
  [['clearable', true]],
  (values) => (values.clear ? [['clearable', true]] : []),
);
