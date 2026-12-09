import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A16-F05',
  title: 'Floating label',
  description:
    'The label sits in the field and floats up on focus or when a value is set.',
  attributes: [
    ['floating-label', true],
    ['label', 'Fruit'],
    ['placeholder', ''],
  ],
});
