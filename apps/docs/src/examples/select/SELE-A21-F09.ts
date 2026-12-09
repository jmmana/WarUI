import { selectDemo, food } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A21-F09',
  'Disabled and hidden groups',
  'A whole group can be closed or removed.',
  {
    options: food,
    props: {
      groupStates: {
        Fruit: { disabled: true, disabledReason: 'Out of season' },
      },
    },
    actions: {
      'hide vegetables': (el) =>
        (el.groupStates = { Vegetables: { hidden: true } }),
      reset: (el) => (el.groupStates = {}),
    },
  },
);
