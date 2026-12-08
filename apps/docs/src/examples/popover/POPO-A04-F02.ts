import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A04-F02',
  'Focus on open and return on close',
  'Focus moves into the panel and returns to the button when it closes.',
  {
    attributes: [
      ['auto-focus', true],
      ['closable', true],
      ['heading', 'Focus'],
    ],
    setup: ({ pop, el }) => {
      pop.append(el('input', '', { 'aria-label': 'Note' }));
    },
    code: "pop.append(el('input', '', { 'aria-label': 'Note' }));",
  },
);
