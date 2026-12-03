import { check } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F02',
  'Show and hide toggle',
  'Activate the button to reveal or mask the password. Focus returns to the field.',
  [check('toggle', 'Visibility button', true)],
  [['revealable', true]],
  (values) => (values.toggle ? [['revealable', true]] : []),
);
