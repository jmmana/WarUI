import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F06',
  'Maximum height',
  'The list scrolls inside the panel.',
  { options: numbered },
);
