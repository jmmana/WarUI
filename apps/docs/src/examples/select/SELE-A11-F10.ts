import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F10',
  'Close on window blur',
  'Open, then switch to another window.',
  { events: ['war-close'] },
);
