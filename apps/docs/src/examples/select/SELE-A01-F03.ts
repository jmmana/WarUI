import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A01-F03',
  title: 'Controlled mode',
  description:
    'The display follows the value property and war-change reports each user choice.',
  setup(element) {
    Object.assign(element, { value: 'apple' });
  },
});
