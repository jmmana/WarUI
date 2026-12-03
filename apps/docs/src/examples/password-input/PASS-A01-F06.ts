import { choice } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F06',
  'Custom mask character',
  'Type a sample password and select the glyph displayed for each masked character.',
  [choice('glyph', 'Mask glyph', '*', ['*', '◆', '•'])],
  [['mask-char', '*']],
  (values) => [['mask-char', String(values.glyph)]],
);
