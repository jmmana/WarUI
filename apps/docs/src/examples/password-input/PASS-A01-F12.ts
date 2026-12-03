import { check } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F12',
  'Read-only and disabled states',
  'Read-only preserves focus and disables editing. Disabled removes the field from the tab sequence. Both suppress reveal and clear.',
  [check('readonly', 'Read-only', true), check('disabled', 'Disabled')],
  [['readonly', true]],
  (values) => [
    ['revealable', true],
    ['clearable', true],
    ...(values.readonly ? [['readonly', true] as const] : []),
    ...(values.disabled ? [['disabled', true] as const] : []),
    ...(values.readonly || values.disabled
      ? [['reason', 'Managed by your administrator'] as const]
      : []),
  ],
  '',
  'demonstration-only',
);
