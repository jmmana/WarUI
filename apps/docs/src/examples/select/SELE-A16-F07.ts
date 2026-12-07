import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A16-F07',
  title: 'Disabled state',
  description: 'A disabled select cannot be focused or opened.',
  attributes: [
    ['disabled', true],
    ['default-value', 'apple'],
  ],
});
