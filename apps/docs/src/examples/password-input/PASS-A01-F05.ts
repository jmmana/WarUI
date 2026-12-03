import { choice } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F05',
  'Show last typed character',
  'On a touch device, tap and type one character at the end of the field to preview it for the selected duration.',
  [
    choice('delay', 'Preview duration in milliseconds', '600', [
      '300',
      '600',
      '1000',
    ]),
  ],
  [['show-last-char', '600']],
  (values) => [['show-last-char', String(values.delay)]],
);
