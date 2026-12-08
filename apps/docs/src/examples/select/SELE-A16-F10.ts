import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A16-F10',
  'Error state',
  'An error message with invalid styling.',
  { attributes: [['error', 'That fruit is out of season']] },
);
