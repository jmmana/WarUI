import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A02-F03',
  'Rule checklist',
  'Each requirement is marked as met or missing while typing.',
  {
    attributes: [
      ['show-rules', true],
      ['minlength', '10'],
      ['require-classes', 'upper number'],
    ],
    sample: 'river',
  },
);
