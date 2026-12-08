import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F02',
  'Loading indicators',
  'The trigger and the list show loading.',
  {
    options: [],
    props: { loader: () => later(['Alpha', 'Beta', 'Gamma'], 1500) },
  },
);
