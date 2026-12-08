import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A20-F03',
  'Locale-aware collation',
  'Swedish puts Ä and Ö after Z; numeric collation puts Item 2 before Item 10.',
  {
    options: ['Öl', 'Zebra', 'Apple', 'Item 10', 'Item 2', 'apple'],
    props: { sort: 'asc' },
    actions: {
      Swedish: (el) => (el.locale = 'sv'),
      German: (el) => (el.locale = 'de'),
      numeric: (el) => (el.collation = { numeric: true }),
      'upper first': (el) => (el.collation = { caseFirst: 'upper' }),
    },
    state: (el) =>
      `order: ${(el.getSections() as { label: string; values: unknown[] }[]).map((s) => `${s.label || 'list'} [${s.values.join(', ')}]`).join(' | ')}`,
  },
);
