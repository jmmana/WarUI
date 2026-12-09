import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F23',
  'Seed data',
  'Seed options are listed while the request runs.',
  {
    options: ['Recent: Bogotá'],
    props: { loader: () => later(['Alpha', 'Beta', 'Gamma'], 1500) },
  },
);
