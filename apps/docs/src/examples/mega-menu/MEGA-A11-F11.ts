import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A11-F11',
  'Deterministic output and fake time',
  'Produces identical output in every environment and supports fake clocks and fixed locales, so tests of animation, debounce and formatting are repeatable. Differences between engines are documented.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.clock = () => 1_700_000_000_000;
      button('Event with fixed time', () => {
        s.toggle(s.value === 'products' ? 'solutions' : 'products');
        log(
          s
            .getEventLog()
            .slice(-1)
            .map((e) => `${e.type} at ${e.at}`)
            .join(''),
        );
      });
    },
    code: "s.clock = () => 1_700_000_000_000;\nbutton('Event with fixed time', () => { s.toggle(s.value === 'products' ? 'solutions' : 'products'); log(s.getEventLog().slice(-1).map((e) => `${e.type} at ${e.at}`).join('')); });",
  },
);
