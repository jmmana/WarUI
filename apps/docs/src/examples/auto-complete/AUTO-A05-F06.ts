import { warAutocompleteExample } from '../../lib/auto-complete-example.js';

const shows = [
  { name: 'Alpine Run', icon: '🏔', tag: 'new', why: 'Sold out', off: true },
  { name: 'Beach Day', icon: '🏖', tag: 'hot', why: '', off: false },
  {
    name: 'City Lights and a very long title that does not fit on a single line',
    icon: '🌆',
    tag: '12 left',
    why: '',
    off: false,
  },
];

export default warAutocompleteExample(
  'AUTO-A05-F06',
  'Trailing meta and badges',
  'meta-field shows trailing text such as a badge or a stock count.',
  [
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['meta-field', 'tag'],
  ],
  { options: shows },
);
