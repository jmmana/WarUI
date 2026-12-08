import { selectDemo, multi } from '../../lib/select-demo-kit.js';

const allergies = [
  'Pollen',
  'Nuts',
  'Dust',
  { value: 'None', label: 'None', exclusive: true },
];

export default selectDemo(
  'SELE-A21-F14',
  'Exclusive option',
  'None clears the allergies; any allergy clears None.',
  {
    options: allergies,
    attributes: [multi],
    actions: {
      'disable others': (el) => (el.exclusiveBehavior = 'disable-others'),
    },
    events: ['war-selection-replaced'],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
