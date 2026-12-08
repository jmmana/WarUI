import { selectDemo } from '../../lib/select-demo-kit.js';

const aliased = [
  { label: 'Ukraine', alias: 'UA' },
  { label: 'United Kingdom', alias: 'UK' },
  { label: 'Duke Islands', alias: '' },
];

export default selectDemo(
  'SELE-A20-F16',
  'Weighted multi-field ranking',
  'Names outweigh aliases; weight 0 ignores a field.',
  {
    options: aliased,
    attributes: [['searchable', true]],
    props: {
      searchRanking: 'relevance',
      keepQuery: true,
      searchFields: [
        { key: 'label', weight: 3 },
        { key: 'alias', weight: 1 },
      ],
    },
    actions: {
      'search uk': (el) => el.search('uk'),
      'ignore alias': (el) =>
        (el.searchFields = [
          { key: 'label', weight: 1 },
          { key: 'alias', weight: 0 },
        ]),
    },
    state: (el) =>
      `results: ${(el.getOrderedOptions() as unknown[]).map((o) => (typeof o === 'string' ? o : (o as { label: string }).label)).join(', ')}`,
  },
);
