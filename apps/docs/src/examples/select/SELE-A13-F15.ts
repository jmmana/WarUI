import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A13-F15',
  'Busy state',
  'While loading the list is aria-busy and "Loading" is announced.',
  {
    options: [],
    props: { loader: () => later(['Alpha', 'Beta', 'Gamma'], 1500) },
  },
);
