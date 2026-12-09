import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F05',
  'Hash Routing for Static Hosting',
  'url-sync="hash" needs no server rules.',
  {
    setup: ({ log, button, make }) => {
      const home = location.href;
      const other = make({ 'url-sync': 'hash' });
      button('Next', async () => {
        await other.next();
        log(location.pathname + location.search + location.hash);
      });
      button('Restore the page URL', () =>
        history.replaceState(null, '', home),
      );
    },
    code: "const home = location.href;\nconst other = make({ 'url-sync': 'hash' });\nbutton('Next', async () => { await other.next(); log(location.pathname + location.search + location.hash); });\nbutton('Restore the page URL', () => history.replaceState(null, '', home));",
  },
);
