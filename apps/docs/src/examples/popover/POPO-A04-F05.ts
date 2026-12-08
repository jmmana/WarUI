import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A04-F05',
  'Keyboard map',
  'While open, press s to save and r to reload.',
  {
    attributes: [['content', 's saves, r reloads, Escape closes']],
    setup: ({ pop, log }) => {
      pop.keymap = { s: () => log('saved'), r: () => log('reloaded') };
    },
    code: "pop.keymap = { s: () => log('saved'), r: () => log('reloaded') };",
  },
);
