import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const people = [
  { id: 'ada', name: 'Ada Lovelace', kind: 'person', team: 'Core', img: '' },
  { id: 'grace', name: 'Grace Hopper', kind: 'person', team: 'Core', img: '' },
  { id: 'build', name: 'build.sh', kind: 'file', team: 'Tools', img: '' },
  { id: 'lint', name: 'lint', kind: 'command', team: 'Tools', img: '' },
];
export default warAutocompleteExample(
  'AUTO-A05-F21',
  'Per-Type Template Selection',
  'templateKeyField picks a template per item kind.',
  [['template-key-field', 'kind']],
  {
    setup: (f) => {
      f.textField = 'name';
      f.valueField = 'id';
      f.options = people;
      f.optionTemplates = {
        person: (c) => `Person ${c.label}`,
        file: (c) => `File ${c.label}`,
        command: (c) => `> ${c.label}`,
      };
    },
  },
);
