import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A02-F12',
  'Live breakpoint indicator',
  'Shows the current breakpoint and grid overlay for design review. Debug only.',
  {
    attributes: [['debug', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      slider(demo, 'Width %', 20, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
      });
      s.addEventListener('war-breakpoint-change', (e) =>
        log('breakpoint ' + JSON.stringify((e as CustomEvent).detail)),
      );
      button('Hide indicator', () => {
        s.debug = false;
      });
      button('Show indicator', () => {
        s.debug = true;
      });
    },
    code: "await s.updateComplete;\nslider(demo, 'Width %', 20, 100, 100, (n) => { s.style.inlineSize = `${n}%`; });\ns.addEventListener('war-breakpoint-change', (e) => log('breakpoint ' + JSON.stringify((e as CustomEvent).detail)));\nbutton('Hide indicator', () => { s.debug = false; });\nbutton('Show indicator', () => { s.debug = true; });",
  },
);
