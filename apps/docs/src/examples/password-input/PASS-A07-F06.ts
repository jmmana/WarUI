import { choice } from '../../lib/element-example.js';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A07-F06',
  'Numbering systems and digits',
  'numbering-system renders counts with other digits.',
  {
    controls: [
      choice('digits', 'Digits', 'arab', ['latn', 'arab', 'deva', 'thai']),
    ],
    attributes: [
      ['show-rules', true],
      ['minlength', '12'],
      ['max-attempts', '5'],
    ],
    setup: ({ field, values }) => {
      field.numberingSystem = String(values.digits);
      field.attempts = 2;
    },
  },
);
