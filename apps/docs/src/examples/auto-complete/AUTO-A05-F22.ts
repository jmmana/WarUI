import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const people = [
  { id: 'ada', name: 'Ada Lovelace', kind: 'person', team: 'Core', img: '' },
  { id: 'grace', name: 'Grace Hopper', kind: 'person', team: 'Core', img: '' },
  { id: 'build', name: 'build.sh', kind: 'file', team: 'Tools', img: '' },
  { id: 'lint', name: 'lint', kind: 'command', team: 'Tools', img: '' },
];
export default warAutocompleteExample(
  'AUTO-A05-F22',
  'Typed Template Context Reference',
  'The template shows every field of the typed context object.',
  [],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'id';
      f.options = people;
      f.optionTemplate = (c) =>
        `${c.index} ${c.label} active=${c.active} selected=${c.selected} disabled=${c.disabled}`;
    },
  },
);
