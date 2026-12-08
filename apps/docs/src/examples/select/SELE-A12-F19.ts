import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A12-F19',
  'Keys while searching',
  'Arrows move the list; Space and Home edit the query.',
  {
    attributes: [['searchable', true]],
    options: cities,
    events: ['war-change'],
  },
);
