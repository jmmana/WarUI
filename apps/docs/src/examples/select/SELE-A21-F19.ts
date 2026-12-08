import { selectDemo } from '../../lib/select-demo-kit.js';

const statesOf = (country: unknown): string[] =>
  country === 'co' ? ['Antioquia', 'Cundinamarca'] : ['Ohio', 'Texas'];

export default selectDemo(
  'SELE-A21-F19',
  'Cascade reset policies',
  'A parent change clears, keeps or picks the first child.',
  {
    options: [],
    props: { optionsFrom: statesOf, parentValue: 'co' },
    actions: {
      Colombia: (el) => (el.parentValue = 'co'),
      'United States': (el) => (el.parentValue = 'us'),
      'no country': (el) => (el.parentValue = ''),
      keep: (el) => (el.onParentChange = 'keep'),
      first: (el) => (el.onParentChange = 'first'),
      'clear policy': (el) => (el.onParentChange = 'clear'),
      flag: (el) => {
        el.onParentChange = 'keep';
        el.staleSelectionPolicy = 'flag';
      },
    },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
