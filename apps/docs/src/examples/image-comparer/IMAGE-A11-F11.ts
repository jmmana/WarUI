import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A11-F11',
  'Deterministic output and fake time',
  'With an injected clock and a fixed locale the output is repeatable.',
  {
    setup: ({ s, log, button }) => {
      s.clock = () => 1000;
      s.locale = 'en-US';
      button('Move divider', () => {
        s.setPosition(s.position === 70 ? 30 : 70);
        log(JSON.stringify(s.getEventLog().at(-1)));
      });
    },
    code: "s.clock = () => 1000;\ns.locale = 'en-US';\nbutton('Move divider', () => { s.setPosition(s.position === 70 ? 30 : 70); log(JSON.stringify(s.getEventLog().at(-1))); });",
  },
);
