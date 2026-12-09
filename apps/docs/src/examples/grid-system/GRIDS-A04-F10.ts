import { warGridSystemExample, slider } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A04-F10',
  'Events and measurements',
  'Emits events when the breakpoint or column count changes and exposes measurements. Order is documented.',
  {
    attributes: [['debug', '']],
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      s.addEventListener('war-breakpoint-change', (e) =>
        log('breakpoint ' + JSON.stringify((e as CustomEvent).detail)),
      );
      slider(demo, 'Width %', 20, 100, 100, (n) => {
        s.style.inlineSize = `${n}%`;
      });
      button('Measurements', () => log(s.getMeasurements().slice(0, 3)));
    },
    code: "await s.updateComplete;\ns.addEventListener('war-breakpoint-change', (e) => log('breakpoint ' + JSON.stringify((e as CustomEvent).detail)));\nslider(demo, 'Width %', 20, 100, 100, (n) => { s.style.inlineSize = `${n}%`; });\nbutton('Measurements', () => log(s.getMeasurements().slice(0, 3)));",
  },
);
