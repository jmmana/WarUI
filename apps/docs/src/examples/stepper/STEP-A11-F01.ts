import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F01',
  'Query Parameter Step Sync',
  'url-sync="query" keeps ?step= current.',
  {
    setup: ({ log, button, make }) => {
      const other = make({ 'url-sync': 'query' });
      const home = location.href;
      button('Restore the page URL', () =>
        history.replaceState(null, '', home),
      );
      button('Next', async () => {
        await other.next();
        log(location.pathname + location.search + location.hash);
      });
    },
    code: "const other = make({ 'url-sync': 'query' });\nconst home = location.href;\nbutton('Restore the page URL', () => history.replaceState(null, '', home));\nbutton('Next', async () => { await other.next(); log(location.pathname + location.search + location.hash); });",
  },
);
