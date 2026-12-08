import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F10',
  'Locale-aware sorting and labels',
  'rule-order="alphabetical" sorts requirements with the locale collator.',
  {
    attributes: [
      ['show-rules', true],
      ['rule-order', 'alphabetical'],
      ['require-classes', 'upper symbol number lower'],
      ['lang', 'es'],
    ],
  },
);
