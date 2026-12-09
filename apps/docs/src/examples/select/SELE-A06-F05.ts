import { selectDemo, cityServer } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A06-F05',
  'Minimum query hint',
  'No request until two characters.',
  {
    attributes: [
      ['searchable', true],
      ['min-query-length', '2'],
    ],
    options: [],
    props: { loader: cityServer },
    events: ['war-load'],
  },
);
