import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F02',
  'Browser Back/Forward Navigation',
  'Back and forward move the stepper.',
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
      button('Browser back', async () => {
        history.back();
        await new Promise((done) => setTimeout(done, 200));
        log(`now ${other.getState().id}`);
      });
    },
    code: "const other = make({ 'url-sync': 'query' });\nconst home = location.href;\nbutton('Restore the page URL', () => history.replaceState(null, '', home));\nbutton('Next', async () => { await other.next(); log(location.pathname + location.search + location.hash); });\nbutton('Browser back', async () => { history.back(); await new Promise((done) => setTimeout(done, 200)); log(`now ${other.getState().id}`); });",
  },
);
