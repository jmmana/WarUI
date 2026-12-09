import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F07',
  'Empty remote results',
  'The server returns nothing.',
  { options: [], props: { loader: () => later([], 400) } },
);
