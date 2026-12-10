import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A10-F08',
  'Typed API and events',
  'Ships complete types for properties, events, methods, slots, parts and tokens, with event detail types and generic data types, and generated editor hints for each framework. Types are tested.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-interaction', (e) =>
        log('war-interaction ' + JSON.stringify((e as CustomEvent).detail)),
      );
      button('Do something', () => {
        s.toggle(s.value === 'products' ? 'solutions' : 'products');
        log(
          s
            .getEventLog()
            .slice(-3)
            .map((e) => e.type)
            .join(', '),
        );
      });
      button('getStats()', () => log(s.getStats()));
    },
    code: "s.addEventListener('war-interaction', (e) => log('war-interaction ' + JSON.stringify((e as CustomEvent).detail)));\nbutton('Do something', () => { s.toggle(s.value === 'products' ? 'solutions' : 'products'); log(s.getEventLog().slice(-3).map((e) => e.type).join(', ')); });\nbutton('getStats()', () => log(s.getStats()));",
  },
);
