import {
  keyState,
  warMultiSelectExample,
} from '../../lib/multi-select-example.js';

const rows = [
  { value: 'de', label: 'Germany', g: 'Europe' },
  { value: 'fr', label: 'France', g: 'Europe' },
  { value: 'jp', label: 'Japan', g: 'Asia' },
];

export default warMultiSelectExample(
  'MULT-A06-F22',
  'Keyboard Navigation Across Groups and Trees',
  'groupJumpKeys makes Page Up and Page Down jump to the first option of the previous or next group.',
  [],
  {
    setup: (f) => {
      f.valueField = 'value';
      f.textField = 'label';
      f.groupBy = 'g';
      f.options = rows;
      f.groupJumpKeys = ['PageUp', 'PageDown'];
      f.show();
    },
    actions: [
      [
        'Next group',
        async (f) => {
          const moved = f.jumpGroup(1);
          await f.updateComplete;
          return { moved, active: keyState(f).active };
        },
      ],
    ],
  },
);
