import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A05-F06',
  'Item-level semantics',
  'Requirements are a named list; each item says met or missing.',
  {
    attributes: [
      ['show-rules', true],
      ['require-classes', 'upper number'],
    ],
    sample: 'Abc',
  },
);
