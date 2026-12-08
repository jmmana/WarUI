import { selectDemo, later } from '../../lib/select-demo-kit.js';

const statesOf = (country: unknown): string[] =>
  country === 'co' ? ['Antioquia', 'Cundinamarca'] : ['Ohio', 'Texas'];

export default selectDemo(
  'SELE-A21-F20',
  'Async cascading with race safety',
  'Switch quickly: only the latest country is listed.',
  {
    options: [],
    props: {
      optionsFrom: (p: string) => later(statesOf(p), p === 'co' ? 900 : 300),
    },
    actions: {
      Colombia: (el) => (el.parentValue = 'co'),
      'United States': (el) => (el.parentValue = 'us'),
      'no country': (el) => (el.parentValue = ''),
    },
    events: ['war-dependency-change'],
  },
);
