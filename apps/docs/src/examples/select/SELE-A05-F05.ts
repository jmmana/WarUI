import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F05',
  'Word-start match',
  '"york" finds both Yorks; "ork" finds nothing.',
  {
    attributes: [
      ['searchable', true],
      ['match-mode', 'word-start'],
    ],
    options: cities,
  },
);
