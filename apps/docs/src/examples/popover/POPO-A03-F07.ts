import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A03-F07',
  'Media and previews',
  'An image preview with an alternative text.',
  {
    attributes: [
      ['heading', 'Preview'],
      ['media-alt', 'A blue square'],
    ],
    setup: ({ pop }) => {
      pop.media =
        'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="220" height="100"><rect width="220" height="100" fill="steelblue"/></svg>';
    },
    code: 'pop.media = \'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="220" height="100"><rect width="220" height="100" fill="steelblue"/></svg>\';',
  },
);
