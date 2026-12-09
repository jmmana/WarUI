import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F01',
  'Promise loader',
  'Open to fetch the options.',
  {
    options: [],
    props: { loader: () => later(['Alpha', 'Beta', 'Gamma'], 1500) },
  },
);
