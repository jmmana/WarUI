import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A06-F09',
  'Typography and number styling',
  'Set the font; counts use tabular numbers.',
  {
    attributes: [
      ['show-estimate', true],
      ['show-rules', true],
      ['minlength', '12'],
    ],
    sample: 'sunshine7',
    setup: ({ field }) => {
      field.style.setProperty('--war-password-font', 'ui-monospace, monospace');
    },
  },
);
