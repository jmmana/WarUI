import { selectDemo } from '../../lib/select-demo-kit.js';

const countries = [
  'Banjo Republic',
  'New Jo',
  'Germany',
  'Jordan',
  'Jo',
  'Mojo',
];

export default selectDemo(
  'SELE-A20-F15',
  'Relevance-ranked results',
  'Type jo: exact, prefix, word start, then substring.',
  {
    options: countries,
    attributes: [['searchable', true]],
    props: { searchRanking: 'relevance', keepQuery: true },
    actions: {
      'search jo': (el) => el.search('jo'),
      unranked: (el) => (el.searchRanking = 'none'),
    },
    state: (el) =>
      `results: ${(el.getOrderedOptions() as unknown[]).map((o) => (typeof o === 'string' ? o : (o as { label: string }).label)).join(', ')}`,
  },
);
