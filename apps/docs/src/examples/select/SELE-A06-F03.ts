import { selectDemo, cityServer } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F03',
  'Server-side search',
  'Each query is answered by a pretend server.',
  {
    attributes: [['searchable', true]],
    options: [],
    props: { loader: cityServer },
    events: ['war-load'],
  },
);
