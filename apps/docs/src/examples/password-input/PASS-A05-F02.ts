import { passwordFieldExample } from '../../lib/password-input-form-example.js';

export default passwordFieldExample(
  'PASS-A05-F02',
  'Keyboard map',
  'Alt+R reveals, Escape hides, Enter submits.',
  [
    ['revealable', true],
    ['reveal-shortcut', 'r'],
  ],
);
