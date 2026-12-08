import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A06-F09',
  'Recent and pinned items',
  'Used items move to a recent section.',
  {
    attributes: [
      ['recent', true],
      ['max-recent', '2'],
    ],
  },
);
