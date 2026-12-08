import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A01-F02',
  'Hover trigger with delays',
  'Rest the pointer on the button: it opens after 400 ms and closes 600 ms after you leave. Touch uses a tap.',
  {
    attributes: [
      ['trigger', 'hover'],
      ['open-delay', '400'],
      ['close-delay', '600'],
    ],
  },
);
