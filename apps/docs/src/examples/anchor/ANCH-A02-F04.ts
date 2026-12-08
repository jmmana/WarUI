import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A02-F04',
  'Bottom of page and last section',
  'At the very bottom the last section is active even if it is short.',
  {
    setup: ({ d, log, button }) => {
      button('Scroll to the end', () => {
        (d.container as HTMLElement).scrollTop = 100000;
      });
      button('Toggle activateLast', () => {
        d.activateLast = !d.activateLast;
        d.measure();
        log(`activateLast: ${d.activateLast}`);
      });
    },
    code: "button('Scroll to the end', () => { (d.container as HTMLElement).scrollTop = 100000; });\nbutton('Toggle activateLast', () => { d.activateLast = !d.activateLast; d.measure(); log(`activateLast: ${d.activateLast}`); });",
  },
);
