import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

export default warAutocompleteExample(
  'AUTO-A23-F25',
  'Screen reader experience for in-grid lookup editing',
  'label names the cell editor and getA11yState verifies the wiring.',
  [['label', 'Assignee']],
  {
    actions: [['Audit', (f) => f.getA11yState()]],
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
