import {
  warMegaMenuExample,
  slider,
  wait,
} from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A04-F05',
  'Orientation and viewport changes',
  'Handles rotation, split screen, on-screen keyboards and browser bars, keeping the open state and focus, and fits panels to the visible area. Content scrolls inside when too tall.',
  {
    attributes: [['collapse-below', '640']],
    setup: async (demo) => {
      const { s, log } = demo;
      slider(demo, 'Menu width px', 320, 960, 960, (n) => {
        s.style.inlineSize = `${n}px`;
        void wait(80).then(() =>
          log(`${n}px wide: collapsed=${s.getState().collapsed}`),
        );
      });
    },
    code: "slider(demo, 'Menu width px', 320, 960, 960, (n) => { s.style.inlineSize = `${n}px`; void wait(80).then(() => log(`${n}px wide: collapsed=${s.getState().collapsed}`)); });",
  },
);
