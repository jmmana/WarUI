import { choice } from '../../lib/element-example.js';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A02-F11',
  'Strength meter styles',
  'Choose a continuous bar, separate segments or text only.',
  {
    controls: [
      choice('style', 'Meter style', 'segments', ['bar', 'segments', 'text']),
    ],
    attributes: [['strength-meter', true]],
    sample: 'sunshine7',
    setup: ({ field, values }) => {
      field.meterStyle = values.style as 'bar' | 'segments' | 'text';
    },
  },
);
