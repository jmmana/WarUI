import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A06-F06',
  'Backdrop and spotlight',
  'The page dims around the anchor.',
  {
    attributes: [
      ['spotlight', true],
      ['content', 'This button is new.'],
      ['placement', 'bottom'],
    ],
  },
);
