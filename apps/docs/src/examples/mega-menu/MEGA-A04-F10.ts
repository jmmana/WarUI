import { warMegaMenuExample, wait } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A04-F10',
  'Container-based responsiveness',
  'Adapts to the width of its container instead of the viewport, so the menu works in sidebars and embedded layouts, with the same breakpoints and modes. Changes are smooth.',
  {
    attributes: [['collapse-below', '520']],
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      const wrap = el('div', '', {
        style: 'inline-size:420px;border:1px dashed gray',
      });
      s.before(wrap);
      wrap.append(s);
      button('Container 420px, window ' + innerWidth + 'px', async () => {
        await wait(80);
        log(
          `collapsed: ${s.getState().collapsed} (the container decides, not the window)`,
        );
      });
      button('Widen the container', async () => {
        wrap.style.inlineSize = '800px';
        await wait(100);
        log('collapsed: ' + s.getState().collapsed);
      });
    },
    code: "const wrap = el('div', '', { style: 'inline-size:420px;border:1px dashed gray' });\ns.before(wrap); wrap.append(s);\nbutton('Container 420px, window ' + innerWidth + 'px', async () => { await wait(80); log(`collapsed: ${s.getState().collapsed} (the container decides, not the window)`); });\nbutton('Widen the container', async () => { wrap.style.inlineSize = '800px'; await wait(100); log('collapsed: ' + s.getState().collapsed); });",
  },
);
