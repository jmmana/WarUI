import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F20',
  'Scroll restoration on reopen',
  'Scroll, close, reopen: the list returns to the same place.',
  { options: numbered, attributes: [['restore-scroll', true]] },
);
