import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F11',
  'Minimum query length',
  'Nothing is listed until two characters are typed.',
  {
    attributes: [
      ['searchable', true],
      ['min-query-length', '2'],
    ],
    options: cities,
  },
);
