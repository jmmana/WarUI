import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F11',
  'Labelled groups',
  'Each group is announced by its heading.',
  { options: food },
);
