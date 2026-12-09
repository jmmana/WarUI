import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F02',
  'Browser Back/Forward Navigation',
  'Back and forward move the stepper.',
  {
    setup: ({ log, button, make }) => {
      const home = location.href;
      const other = make({ 'url-sync': 'query' });
      button('Next', async () => {
        await other.next();
        log(location.pathname + location.search + location.hash);
      });
      button('Browser back', async () => {
        history.back();
        await new Promise((done) => setTimeout(done, 200));
        log(`now ${other.getState().id}`);
      });
      button('Restore the page URL', () =>
        history.replaceState(null, '', home),
      );
    },
    code: "const home = location.href;\nconst other = make({ 'url-sync': 'query' });\nbutton('Next', async () => { await other.next(); log(location.pathname + location.search + location.hash); });\nbutton('Browser back', async () => { history.back(); await new Promise((done) => setTimeout(done, 200)); log(`now ${other.getState().id}`); });\nbutton('Restore the page URL', () => history.replaceState(null, '', home));",
  },
);
