import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F04',
  'Path Segment Routing',
  'url-sync="path" writes /step/name.',
  {
    setup: ({ log, button, make }) => {
      const home = location.href;
      const other = make({ 'url-sync': 'path' });
      button('Next', async () => {
        await other.next();
        log(location.pathname + location.search + location.hash);
      });
      button('Restore the page URL', () =>
        history.replaceState(null, '', home),
      );
    },
    code: "const home = location.href;\nconst other = make({ 'url-sync': 'path' });\nbutton('Next', async () => { await other.next(); log(location.pathname + location.search + location.hash); });\nbutton('Restore the page URL', () => history.replaceState(null, '', home));",
  },
);
