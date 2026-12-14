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
  'AUTO-A05-F14',
  'Footer template',
  'footer-text adds a fixed row below the options.',
  [
    ['text-field', 'name'],
    ['value-field', 'name'],
    ['footer-text', 'Prices include tax'],
    ['open-on-focus', true],
  ],
  { options: shows },
);
