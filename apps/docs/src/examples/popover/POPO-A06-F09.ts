import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A06-F09',
  'Scrollbars and overflow styling',
  'A thin scrollbar with faded edges.',
  {
    attributes: [
      ['fade-edges', true],
      ['max-height', '140'],
    ],
    setup: ({ pop }) => {
      pop.style.setProperty('--war-popover-scrollbar-width', 'thin');
      pop.content = 'Scroll me. '.repeat(60);
    },
    code: "pop.style.setProperty('--war-popover-scrollbar-width', 'thin');\npop.content = 'Scroll me. '.repeat(60);",
  },
);
