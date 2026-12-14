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
  'AUTO-A05-F18',
  'Long label truncation and full-text reveal',
  'truncate cuts a long label with an ellipsis; the tooltip shows the full text.',
  [
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['truncate', true],
    ['open-on-focus', true],
  ],
  { options: shows },
);
