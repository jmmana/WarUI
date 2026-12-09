import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F08',
  'Wrap around',
  'Arrow Up on the first option goes to the last.',
  { attributes: [['wrap', true]] },
);
