import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const people = [
  { id: 'ada', name: 'Ada Lovelace', kind: 'person', team: 'Core', img: '' },
  { id: 'grace', name: 'Grace Hopper', kind: 'person', team: 'Core', img: '' },
  { id: 'build', name: 'build.sh', kind: 'file', team: 'Tools', img: '' },
  { id: 'lint', name: 'lint', kind: 'command', team: 'Tools', img: '' },
];
export default warAutocompleteExample(
  'AUTO-A05-F17',
  'State-Aware Option Rendering',
  'selected-indicator draws a checkmark; the template also sees active/selected flags.',
  [
    ['selected-indicator', true],
    ['value', 'ada'],
  ],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'id';
      f.options = people;
    },
  },
);
