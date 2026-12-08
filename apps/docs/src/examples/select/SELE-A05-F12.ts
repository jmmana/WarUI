import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F12',
  'Debounced search',
  'The list updates 500 ms after you stop typing.',
  {
    attributes: [
      ['searchable', true],
      ['search-debounce', '500'],
    ],
    options: cities,
    events: ['war-search'],
  },
);
