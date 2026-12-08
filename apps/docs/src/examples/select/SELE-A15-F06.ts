import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F06',
  'Error message',
  'Submit empty to see the message.',
  { attributes: [['required', true]], form: true },
);
