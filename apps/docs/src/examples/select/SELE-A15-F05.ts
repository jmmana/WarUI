import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A15-F05',
  'Required',
  'Submitting empty is blocked.',
  { attributes: [['required', true]], form: true },
);
