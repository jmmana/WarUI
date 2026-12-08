import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A04-F03',
  'Focus trap and modal mode',
  'Tab cycles inside the panel and the page behind is dimmed.',
  {
    attributes: [
      ['modal', true],
      ['closable', true],
      ['heading', 'Modal'],
    ],
    setup: ({ pop, el }) => {
      pop.append(
        el('input', '', { 'aria-label': 'First' }),
        el('input', '', { 'aria-label': 'Second' }),
      );
    },
    code: "pop.append(el('input', '', { 'aria-label': 'First' }), el('input', '', { 'aria-label': 'Second' }));",
  },
);
