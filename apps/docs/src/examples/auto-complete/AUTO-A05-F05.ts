import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const people = [
  { id: 'ada', name: 'Ada Lovelace', kind: 'person', team: 'Core', img: '' },
  { id: 'grace', name: 'Grace Hopper', kind: 'person', team: 'Core', img: '' },
  { id: 'build', name: 'build.sh', kind: 'file', team: 'Tools', img: '' },
  { id: 'lint', name: 'lint', kind: 'command', team: 'Tools', img: '' },
];
export default warAutocompleteExample(
  'AUTO-A05-F05',
  'Avatars with Initials Fallback',
  'avatar-field points at an empty image URL, so initials are generated.',
  [['avatar-field', 'img']],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'id';
      f.options = people;
    },
  },
);
