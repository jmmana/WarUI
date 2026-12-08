import { choice } from '../../lib/element-example.js';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A02-F12',
  'Policy presets',
  'nist, classic and strict set length, classes and checks at once.',
  {
    controls: [
      choice('policy', 'Policy', 'classic', ['nist', 'classic', 'strict']),
    ],
    attributes: [['show-rules', true]],
    sample: 'sunshine7',
    setup: ({ field, values }) => {
      field.policy = values.policy as 'nist' | 'classic' | 'strict';
    },
  },
);
