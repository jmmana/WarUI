import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F06',
  'Fuzzy match',
  '"bsn" finds Boston.',
  {
    attributes: [
      ['searchable', true],
      ['match-mode', 'fuzzy'],
      ['fuzzy-threshold', '0.3'],
    ],
    options: cities,
  },
);
