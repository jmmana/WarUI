import { selectDemo, numbered } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A10-F08',
  'Scroll containment',
  'Scrolling past the end of the list does not move the page.',
  { options: numbered },
);
