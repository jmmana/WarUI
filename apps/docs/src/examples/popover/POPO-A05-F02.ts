import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A05-F02',
  'Hover card preset',
  'A profile card with avatar and badge.',
  {
    attributes: [
      ['variant', 'hovercard'],
      ['trigger', 'hover focus'],
      ['avatar', 'AL'],
      ['badge', 'Admin'],
      ['heading', 'Ada Lovelace'],
      ['content', 'Writes the first programs.'],
    ],
  },
);
