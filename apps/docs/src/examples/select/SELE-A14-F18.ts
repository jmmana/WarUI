import { selectDemo, cityServer } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A14-F18',
  'Server-side filtering with request cancellation',
  'Type quickly: superseded requests are aborted through their signal.',
  {
    options: [],
    attributes: [['searchable', true]],
    props: { loader: cityServer },
    events: ['war-search'],
  },
);
