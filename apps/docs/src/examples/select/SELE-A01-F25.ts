import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A01-F25',
  title: 'Duplicate value and key detection',
  description:
    'Two options share the key "b". With development mode on, the console warns once per duplicate.',
  options: ['a', 'b', 'b', 'c'],
});
