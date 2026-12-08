import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A07-F02',
  'Keyboard map',
  'Enter or Space opens, Escape closes, h shows the list of keys.',
  {
    attributes: [['content', 'Enter, Space, Escape, h']],
    setup: ({ pop, log }) => {
      pop.keymap = { h: () => log('Enter/Space open - Escape close - h help') };
      pop.addEventListener('keydown', (event) => log(`key ${event.key}`));
    },
    code: "pop.keymap = { h: () => log('Enter/Space open - Escape close - h help') };\npop.addEventListener('keydown', (event) => log(`key ${event.key}`));",
  },
);
