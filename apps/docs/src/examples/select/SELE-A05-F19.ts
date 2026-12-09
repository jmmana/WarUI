import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F19',
  'Programmatic search',
  'Search from code.',
  {
    attributes: [['searchable', true]],
    options: cities,
    actions: { "search('bo')": (e) => e.search('bo') },
    events: ['war-search'],
  },
);
