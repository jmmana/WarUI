import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A04-F07',
  'Clipboard and screenshot caution',
  'Warns while revealed or copied, and masks again when the page is hidden.',
  {
    attributes: [
      ['caution', true],
      ['revealable', true],
      ['allow-copy', true],
    ],
    sample: 'demo-only-value',
  },
);
