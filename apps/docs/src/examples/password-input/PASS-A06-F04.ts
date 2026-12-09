import { choice } from '../../lib/element-example.js';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A06-F04',
  'Density and size scales',
  'compact, comfortable and spacious.',
  {
    controls: [
      choice('density', 'Density', 'compact', [
        'compact',
        'comfortable',
        'spacious',
      ]),
    ],
    attributes: [['revealable', true]],
    setup: ({ field, values }) => {
      field.density = values.density as 'compact' | 'comfortable' | 'spacious';
    },
  },
);
