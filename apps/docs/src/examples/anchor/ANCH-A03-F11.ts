import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A03-F11',
  'Scroll lock and interruption rules',
  'A wheel or touch stops the glide when interruptible.',
  {
    setup: ({ d, log, button }) => {
      d.duration = 3000;
      button('Slow glide (use the wheel to take over)', () => {
        (d.container as HTMLElement).scrollTop = 0;
        d.scrollTo('reference');
      });
      button('Toggle interruptible', () => {
        d.interruptible = !d.interruptible;
        log(`interruptible: ${d.interruptible}`);
      });
    },
    code: "d.duration = 3000;\nbutton('Slow glide (use the wheel to take over)', () => { (d.container as HTMLElement).scrollTop = 0; d.scrollTo('reference'); });\nbutton('Toggle interruptible', () => { d.interruptible = !d.interruptible; log(`interruptible: ${d.interruptible}`); });",
  },
);
