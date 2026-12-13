import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const people = [
  { id: 'ada', name: 'Ada Lovelace', kind: 'person', team: 'Core', img: '' },
  { id: 'grace', name: 'Grace Hopper', kind: 'person', team: 'Core', img: '' },
  { id: 'build', name: 'build.sh', kind: 'file', team: 'Tools', img: '' },
  { id: 'lint', name: 'lint', kind: 'command', team: 'Tools', img: '' },
];
export default warAutocompleteExample(
  'AUTO-A05-F24',
  'Safe Rendering and Sanitisation',
  'A label with markup renders as text, never as an element.',
  [],
  {
    setup: (f) => {
      f.textField = 'name';
      f.options = [{ id: 'x', name: '<img src=x onerror=alert(1)>' }];
    },
  },
);
