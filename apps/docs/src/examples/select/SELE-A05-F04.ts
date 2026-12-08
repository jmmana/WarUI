import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F04',
  'Starts-with match',
  '"york" finds York but not New York.',
  {
    attributes: [
      ['searchable', true],
      ['match-mode', 'starts-with'],
    ],
    options: cities,
  },
);
