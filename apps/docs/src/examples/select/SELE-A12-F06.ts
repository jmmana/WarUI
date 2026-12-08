import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F06',
  'Page Up and Page Down',
  'They move five options at a time.',
  { options: numbered, attributes: [['page-size', '5']] },
);
