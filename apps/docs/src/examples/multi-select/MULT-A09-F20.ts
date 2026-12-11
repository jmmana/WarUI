import { warMultiSelectExample } from '../../lib/multi-select-example.js';

const rows = [
  {
    value: 'ada',
    label: 'Ada Lovelace',
    icon: 'A',
    count: '3',
    note: 'Retired',
    off: true,
  },
  {
    value: 'bob',
    label: 'Bob Stone',
    icon: 'B',
    count: '',
    note: '',
    off: false,
  },
  {
    value: 'cy',
    label: 'Cy Young',
    icon: 'C',
    count: '12',
    note: '',
    off: false,
  },
];

export default warMultiSelectExample(
  'MULT-A09-F20',
  'Template context state',
  'The template receives option, selected, active, disabled, index and query.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.disabledField = 'off';
      f.options = rows;
      f.optionTemplate = (ctx) => `#${ctx.index} ${ctx.label}`;
      f.show();
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
