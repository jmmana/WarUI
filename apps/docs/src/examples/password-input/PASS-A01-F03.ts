import { choice } from '../../lib/element-example.js';
import { passwordExample } from '../../lib/password-example.js';

export default passwordExample(
  'PASS-A01-F03',
  'Hold to reveal',
  'Press and hold the reveal button with a pointer, Space, or Enter. Release to mask the password again.',
  [choice('mode', 'Reveal mode', 'hold', ['hold', 'toggle'])],
  [
    ['revealable', true],
    ['reveal-mode', 'hold'],
  ],
  (values) => [
    ['revealable', true],
    ['reveal-mode', String(values.mode)],
  ],
);
