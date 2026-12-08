import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A03-F09',
  'Menu item visual states (active, selected, disabled, destructive)',
  'Active, selected, disabled and destructive entries look different.',
  {
    setup: ({ split }) => {
      split.items = [
        { id: 'a', label: 'Active on hover or focus' },
        { id: 'b', label: 'Selected', selected: true },
        { id: 'c', label: 'Disabled', disabled: true },
        { id: 'd', label: 'Destructive', destructive: true },
      ];
    },
    code: "split.items = [\n  { id: 'a', label: 'Active on hover or focus' },\n  { id: 'b', label: 'Selected', selected: true },\n  { id: 'c', label: 'Disabled', disabled: true },\n  { id: 'd', label: 'Destructive', destructive: true },\n];",
  },
);
