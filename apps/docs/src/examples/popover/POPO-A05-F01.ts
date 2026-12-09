import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F01',
  'Tooltip preset',
  'A short hint on hover or focus, also exposed as the button description.',
  {
    attributes: [
      ['variant', 'tooltip'],
      ['trigger', 'hover focus'],
      ['content', 'Save (Ctrl+S)'],
      ['placement', 'top'],
      ['arrow', true],
    ],
  },
);
