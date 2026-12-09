import { selectDemo } from '../../lib/select-demo-kit.js';

const statesOf = (country: unknown): string[] =>
  country === 'co' ? ['Antioquia', 'Cundinamarca'] : ['Ohio', 'Texas'];

export default selectDemo(
  'SELE-A21-F18',
  'Dependent select',
  'The state list follows the country and waits until there is one.',
  {
    options: [],
    props: { optionsFrom: statesOf },
    actions: {
      Colombia: (el) => (el.parentValue = 'co'),
      'United States': (el) => (el.parentValue = 'us'),
      'no country': (el) => (el.parentValue = ''),
    },
    events: ['war-dependency-change'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
