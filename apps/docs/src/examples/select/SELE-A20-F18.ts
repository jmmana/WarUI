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
  'SELE-A20-F18',
  'Ranking tie-breakers',
  'Equal matches are ordered by source, label or length.',
  {
    options: countries,
    attributes: [['searchable', true]],
    props: { searchRanking: 'relevance', keepQuery: true },
    actions: {
      'search jo': (el) => el.search('jo'),
      'by label': (el) => (el.searchTieBreaker = 'label'),
      shorter: (el) => (el.searchTieBreaker = 'shorter'),
    },
    state: (el) =>
      `results: ${(el.getOrderedOptions() as unknown[]).map((o) => (typeof o === 'string' ? o : (o as { label: string }).label)).join(', ')}`,
  },
);
