import { check } from '../../lib/element-example.js';
import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A03-F04',
  'Paste handling',
  'Pasting is allowed by default; no-paste blocks it and says so.',
  {
    controls: [check('block', 'Block pasting', true)],
    setup: ({ field, values }) => {
      field.noPaste = Boolean(values.block);
    },
  },
);
