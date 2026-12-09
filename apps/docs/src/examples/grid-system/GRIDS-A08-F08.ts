import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A08-F08',
  'Typed API and events',
  'Ships complete types for properties, events, methods, slots, parts and tokens, with event detail types and generic data types, and generated editor hints for each framework. Types are tested.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.addEventListener('war-interaction', (e) =>
        log('war-interaction ' + JSON.stringify((e as CustomEvent).detail)),
      );
      button('Do something', () => {
        s.move(0, 1);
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
    code: "s.addEventListener('war-interaction', (e) => log('war-interaction ' + JSON.stringify((e as CustomEvent).detail)));\nbutton('Do something', () => { s.move(0, 1); log(s.getEventLog().slice(-3).map((e) => e.type).join(', ')); });\nbutton('getStats()', () => log(s.getStats()));",
  },
);
