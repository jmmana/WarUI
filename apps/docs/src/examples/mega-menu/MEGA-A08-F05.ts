import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A08-F05',
  'Exposed parts',
  'Exposes the main pieces of the WarMegaMenu, such as the bar, triggers, panels, columns, links and featured content, as named parts that the page can style from outside without touching internals.',
  {
    setup: async (demo) => {
      const { s, log, button, stage, doc } = demo;
      const style = doc.createElement('style');
      style.textContent =
        'war-mega-menu.parts::part(bar){outline:2px dashed orange;outline-offset:2px}';
      stage.append(style);
      button('Style ::part(bar)', () => {
        s.classList.toggle('parts');
        log('::part(bar) styled from the page');
      });
    },
    code: "const style = doc.createElement('style');\nstyle.textContent = 'war-mega-menu.parts::part(bar){outline:2px dashed orange;outline-offset:2px}';\nstage.append(style);\nbutton('Style ::part(bar)', () => { s.classList.toggle('parts'); log('::part(bar) styled from the page'); });",
  },
);
