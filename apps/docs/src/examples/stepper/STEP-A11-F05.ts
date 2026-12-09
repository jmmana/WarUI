import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F05',
  'Hash Routing for Static Hosting',
  'url-sync="hash" needs no server rules.',
  {
    setup: ({ log, button, make }) => {
      const other = make({ 'url-sync': 'hash' });
      const home = location.href;
      button('Restore the page URL', () =>
        history.replaceState(null, '', home),
      );
      button('Next', async () => {
        await other.next();
        log(location.pathname + location.search + location.hash);
      });
    },
    code: "const other = make({ 'url-sync': 'hash' });\nconst home = location.href;\nbutton('Restore the page URL', () => history.replaceState(null, '', home));\nbutton('Next', async () => { await other.next(); log(location.pathname + location.search + location.hash); });",
  },
);
