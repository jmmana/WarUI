import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F09',
  'Programmatic start, stop and jump',
  'start(), stop() and goTo() work from code; invalid input is ignored.',
  {
    setup: ({ s, log, button }) => {
      button('start()', () => s.start());
      button('goTo(2)', () => log(`goTo(2): ${s.goTo(2)}`));
      button('goTo(99)', () => log(`goTo(99): ${s.goTo(99)}`));
      button('stop()', () => s.stop());
    },
    code: "button('start()', () => s.start());\nbutton('goTo(2)', () => log(`goTo(2): ${s.goTo(2)}`));\nbutton('goTo(99)', () => log(`goTo(99): ${s.goTo(99)}`));\nbutton('stop()', () => s.stop());",
  },
);
