import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A04-F01',
  title: 'Static array of option objects',
  description:
    'Objects with value and label render as options; value null can mean any.',
  options: [
    { value: null, label: 'Any status' },
    { value: 'open', label: 'Open' },
    { value: 'closed', label: 'Closed' },
  ],
});
