import { selectExample } from '../../lib/select-example.js';

export default selectExample({
  id: 'SELE-A04-F06',
  title: 'Disabled accessor',
  description:
    'A property name or function decides which options are disabled.',
  attributes: [['option-disabled', 'soldOut']],
  options: [
    { value: 'a', label: 'Available' },
    { value: 'b', label: 'Sold out', soldOut: true },
  ],
});
