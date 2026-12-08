import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A01-F09',
  'Disabled and conditional opening',
  'Pick a rule, then press the button: the log says why opening was refused.',
  {
    setup: ({ pop, log, button }) => {
      button('Toggle disabled', () => {
        pop.disabled = !pop.disabled;
        log(`disabled = ${pop.disabled}`);
      });
      button('Require data', () => {
        pop.canOpen = () =>
          new Promise((done) => setTimeout(() => done(false), 300));
        log('async rule added: no data yet');
      });
    },
    code: "button('Toggle disabled', () => { pop.disabled = !pop.disabled; log(`disabled = ${pop.disabled}`); });\nbutton('Require data', () => {\n  pop.canOpen = () => new Promise((done) => setTimeout(() => done(false), 300));\n  log('async rule added: no data yet');\n});",
  },
);
