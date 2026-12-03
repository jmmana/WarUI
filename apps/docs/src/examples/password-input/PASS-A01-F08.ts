import { check, choice } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F08',
  'Reveal on focus or keyboard shortcut',
  'Press Alt plus the selected key in the input, or enable reveal on focus. Leaving the input masks it.',
  [
    choice('key', 'Shortcut key', 'r', ['r', 'y']),
    check('focus', 'Reveal on focus'),
  ],
  [['reveal-shortcut', 'r']],
  (values) => [
    ['reveal-shortcut', String(values.key)],
    ...(values.focus ? [['reveal-on-focus', true] as const] : []),
  ],
);
