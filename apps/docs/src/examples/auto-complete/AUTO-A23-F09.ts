import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F09',
  'Popup positioning and clipping in scrollable grids',
  'positionStrategy fixed keeps the list from being clipped by a scrolling cell.',
  [
    ['positionStrategy', 'fixed'],
    ['popupPlacement', 'bottom'],
  ],
  {
    setup: (f) => {
      f.options = [
        { id: 'ada', name: 'Ada Lovelace' },
        { id: 'grace', name: 'Grace Hopper' },
        { id: 'alan', name: 'Alan Turing' },
      ];
      f.textField = 'name';
      f.valueField = 'id';
    },
  },
);
