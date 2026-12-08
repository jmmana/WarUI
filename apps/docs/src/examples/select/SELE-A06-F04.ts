import { selectDemo, cityServer } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F04',
  'Debounced requests',
  'Requests start 400 ms after you stop typing.',
  {
    attributes: [
      ['searchable', true],
      ['search-debounce', '400'],
    ],
    options: [],
    props: { loader: cityServer },
    events: ['war-load'],
  },
);
