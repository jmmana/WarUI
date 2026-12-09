import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A11-F09',
  'Resize and container responsiveness',
  'Resize the window while open: the panel stays attached and inside the view.',
  {
    attributes: [
      ['max-width', '600'],
      [
        'content',
        'A long sentence that wraps when there is less room on screen.',
      ],
      ['close-on-outside', 'false'],
    ],
  },
);
