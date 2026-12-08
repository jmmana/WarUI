import { selectDemo, cities } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A05-F15',
  'Custom filter',
  'Type a number to list cities with that many letters.',
  {
    attributes: [['searchable', true]],
    options: cities,
    props: { filter: (o: string, q: string) => o.length === Number(q) },
  },
);
