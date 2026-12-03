import { check } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F09',
  'Prevent copy and cut of masked value',
  'Select the masked sample and copy or cut it using the keyboard or context menu. Enable copying to delegate to the browser.',
  [check('copy', 'Allow native copy and cut')],
  [],
  (values) => (values.copy ? [['allow-copy', true]] : []),
);
