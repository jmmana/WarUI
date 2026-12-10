import {
  warMegaMenuExample,
  slider,
  wait,
} from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A04-F01',
  'Collapse to a mobile menu',
  'Switches to a button that opens a full-height drawer or overlay below a breakpoint, using the same items, with a close control and scroll lock. The breakpoint is configurable.',
  {
    attributes: [['collapse-below', '600']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      slider(demo, 'Width px', 280, 900, 900, (n) => {
        s.style.inlineSize = `${n}px`;
        void wait(80).then(() =>
          log(
            `${n}px: ${s.getState().collapsed ? 'collapsed to a menu button' : 'full bar'}`,
          ),
        );
      });
    },
    code: "slider(demo, 'Width px', 280, 900, 900, (n) => { s.style.inlineSize = `${n}px`; void wait(80).then(() => log(`${n}px: ${s.getState().collapsed ? 'collapsed to a menu button' : 'full bar'}`)); });",
  },
);
