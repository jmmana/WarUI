import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A02-F04',
  'Size matching and constraints',
  'The panel takes the width of its anchor and scrolls past 120 px of height.',
  {
    attributes: [
      ['match-width', true],
      ['max-height', '120'],
    ],
    setup: ({ pop, anchor }) => {
      anchor.style.inlineSize = '18rem';
      pop.content = 'A long paragraph. '.repeat(40);
    },
    code: "anchor.style.inlineSize = '18rem';\npop.content = 'A long paragraph. '.repeat(40);",
  },
);
