import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F05',
  'Bidirectional text',
  'text-direction="auto" follows the typed script; rule text is isolated.',
  {
    attributes: [
      ['text-direction', 'auto'],
      ['revealable', true],
      ['show-rules', true],
      ['minlength', '6'],
    ],
    sample: 'مرحبا abc',
  },
);
