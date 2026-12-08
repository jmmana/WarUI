import { warSplitButtonExample } from '../../lib/split-button-example.js';

export default warSplitButtonExample(
  'SPLIT-A02-F12',
  'Controlled open state & onOpenChange callback',
  'In controlled mode the page decides when the menu opens.',
  {
    setup: ({ split, log, button }) => {
      split.controlled = true;
      split.closeOnOutside = false;
      split.addEventListener('war-open-change', (event) => {
        const { open } = (event as CustomEvent<{ open: boolean }>).detail;
        log(`menu asks to ${open ? 'open' : 'close'}`);
      });
      button('Apply open = !open', () => (split.open = !split.open));
    },
    code: "split.controlled = true;\nsplit.closeOnOutside = false;\nsplit.addEventListener('war-open-change', (event) => {\n  const { open } = (event as CustomEvent<{ open: boolean }>).detail;\n  log(`menu asks to ${open ? 'open' : 'close'}`);\n});\nbutton('Apply open = !open', () => (split.open = !split.open));",
  },
);
