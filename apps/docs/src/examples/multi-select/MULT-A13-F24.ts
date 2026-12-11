import {
  warMultiSelectExample,
  clickOption,
} from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A13-F24',
  'Cancelable pointer selection hooks',
  'beforePointerSelect gets the gesture and pointer type and can veto a pending selection.',
  [],
  {
    setup: (f) => {
      f.options = ['Alpha', 'Bravo', 'Charlie'];
      f.beforePointerSelect = (ctx) => ctx.value !== 'Bravo';
      f.show();
    },
    actions: [
      ['Click Alpha', (f) => clickOption(f, 'Alpha')],
      ['Click Bravo (vetoed)', (f) => clickOption(f, 'Bravo')],
    ],
  },
);
