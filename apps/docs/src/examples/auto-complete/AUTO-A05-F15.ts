import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const people = [
  { id: 'ada', name: 'Ada Lovelace', kind: 'person', team: 'Core', img: '' },
  { id: 'grace', name: 'Grace Hopper', kind: 'person', team: 'Core', img: '' },
  { id: 'build', name: 'build.sh', kind: 'file', team: 'Tools', img: '' },
  { id: 'lint', name: 'lint', kind: 'command', team: 'Tools', img: '' },
];
export default warAutocompleteExample(
  'AUTO-A05-F15',
  'Group Header Templates',
  'groupBy team with a header template showing the count; headers are sticky.',
  [
    ['group-by', 'team'],
    ['sticky-group-headers', true],
  ],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'id';
      f.options = people;
      f.groupHeaderTemplate = (g) => `${g.label} - ${g.count}`;
    },
  },
);
