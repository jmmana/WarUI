import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F20',
  'Active option after filtering',
  'The first result is active, so Enter picks it.',
  {
    attributes: [['searchable', true]],
    options: cities,
    events: ['war-change'],
  },
);
