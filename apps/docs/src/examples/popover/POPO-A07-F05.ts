import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F05',
  'Data as text alternative',
  'describe() returns the text form of what the panel shows.',
  {
    attributes: [
      ['heading', 'Storage'],
      ['content', '72 percent used'],
    ],
    setup: ({ pop, log, button }) => {
      button('describe()', () => log(pop.describe()));
    },
    code: "button('describe()', () => log(pop.describe()));",
  },
);
