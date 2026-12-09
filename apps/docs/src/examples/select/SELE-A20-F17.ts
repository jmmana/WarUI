import { selectDemo } from '../../lib/select-demo-kit.js';

const countries = [
  'Banjo Republic',
  'New Jo',
  'Germany',
  'Jordan',
  'Jo',
  'Mojo',
];

const letters = (option: unknown, query: string) => {
  const text = String(option).toLowerCase();
  let at = 0;
  let found = 0;
  for (const letter of query.toLowerCase()) {
    const next = text.indexOf(letter, at);
    if (next < 0) continue;
    found++;
    at = next + 1;
  }
  const score = found / Math.max(query.length, text.length);
  return score > 0.5 ? score : null;
};

export default selectDemo(
  'SELE-A20-F17',
  'Custom search scorer',
  'A typo-tolerant scorer finds Germany from Grmany.',
  {
    options: countries,
    attributes: [['searchable', true]],
    props: { searchScorer: letters, keepQuery: true },
    actions: {
      'search Grmany': (el) => el.search('Grmany'),
      stricter: (el) => (el.searchMinScore = 0.8),
    },
    state: (el) =>
      `results: ${(el.getOrderedOptions() as unknown[]).map((o) => (typeof o === 'string' ? o : (o as { label: string }).label)).join(', ')}`,
  },
);
