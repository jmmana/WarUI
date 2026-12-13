import { selectDemo, later, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A11-F26',
  'Lazy loading on first open',
  'The loader runs once; reopening keeps the list.',
  {
    options: [],
    attributes: [['load-on-open', 'once']],
    props: { loader: () => later(cities, 800) },
  },
);
