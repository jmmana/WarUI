import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A11-F11',
  'Deterministic output and fake time',
  'With an injected clock and a fixed locale the output is repeatable.',
  {
    setup: ({ s, log, button }) => {
      s.clock = () => 1000;
      s.locale = 'en-US';
      button('Next image', () => {
        s.loop = true;
        s.next();
        log(JSON.stringify(s.getEventLog().at(-1)));
      });
    },
    code: "s.clock = () => 1000;\ns.locale = 'en-US';\nbutton('Next image', () => { s.loop = true; s.next(); log(JSON.stringify(s.getEventLog().at(-1))); });",
  },
);
