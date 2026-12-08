import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A04-F06',
  'Hover bridge and pointer leave',
  'Move across the gap into the panel: it stays open.',
  {
    attributes: [
      ['trigger', 'hover'],
      ['offset', '20'],
      ['close-delay', '400'],
      ['open-delay', '0'],
    ],
  },
);
