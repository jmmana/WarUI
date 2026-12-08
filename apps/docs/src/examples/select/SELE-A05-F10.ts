import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F10',
  'Empty result message',
  'Search "zzz".',
  {
    attributes: [['searchable', true]],
    options: cities,
    props: { messages: { empty: 'No city matches' } },
  },
);
