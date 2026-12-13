import {
  warMultiSelectExample,
  pressKey,
} from '../../lib/multi-select-example.js';

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
  { value: 'kr', label: 'Korea', g: 'Asia' },
];

export default warMultiSelectExample(
  'MULT-A12-F20',
  'Group-level keyboard selection',
  'With group-keyboard, Up from a group first option focuses its header; Enter toggles the whole group and shows a mixed state.',
  [['group-keyboard', '']],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.groupBy = 'g';
      f.options = rows;
      f.show();
    },
    actions: [
      ['Down', (f) => pressKey(f, 'ArrowDown')],
      ['Up (to header)', (f) => pressKey(f, 'ArrowUp')],
      ['Enter (toggle group)', (f) => pressKey(f, 'Enter')],
    ],
  },
);
