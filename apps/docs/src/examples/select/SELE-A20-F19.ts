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
  'SELE-A20-F19',
  'Boost pinned results',
  'A pinned Jordan leads its tier, or every tier if allowed.',
  {
    options: countries,
    attributes: [['searchable', true]],
    props: {
      searchRanking: 'relevance',
      keepQuery: true,
      pinnedValues: ['Jordan'],
      searchBoost: { pinned: 10 },
    },
    actions: {
      'search jo': (el) => el.search('jo'),
      'cross tiers': (el) => (el.searchBoost = { pinned: 10, crossTier: true }),
    },
    state: (el) =>
      `results: ${(el.getOrderedOptions() as unknown[]).map((o) => (typeof o === 'string' ? o : (o as { label: string }).label)).join(', ')}`,
  },
);
