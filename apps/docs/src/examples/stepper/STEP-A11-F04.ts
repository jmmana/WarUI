import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F04',
  'Path Segment Routing',
  'url-sync="path" writes /step/name.',
  {
    setup: ({ log, button, make }) => {
      const other = make({ 'url-sync': 'path' });
      const home = location.href;
      button('Restore the page URL', () =>
        history.replaceState(null, '', home),
      );
      button('Next', async () => {
        await other.next();
        log(location.pathname + location.search + location.hash);
      });
    },
    code: "const other = make({ 'url-sync': 'path' });\nconst home = location.href;\nbutton('Restore the page URL', () => history.replaceState(null, '', home));\nbutton('Next', async () => { await other.next(); log(location.pathname + location.search + location.hash); });",
  },
);
