import { warStepperExample } from '../../lib/stepper-example.js';

export default warStepperExample(
  'STEP-A11-F03',
  'Step Slugs in URLs',
  'slug sets the text used in the URL.',
  {
    setup: ({ s, log, button }) => {
      const home = location.href;
      button('Restore the page URL', () =>
        history.replaceState(null, '', home),
      );
      s.urlSync = 'hash';
      s.updateStep('address', { slug: 'where-to' });
      button('Next', async () => {
        await s.updateComplete;
        await s.next();
        log(location.hash);
      });
    },
    code: "const home = location.href;\nbutton('Restore the page URL', () => history.replaceState(null, '', home));\ns.urlSync = 'hash';\ns.updateStep('address', { slug: 'where-to' });\nbutton('Next', async () => { await s.updateComplete; await s.next(); log(location.hash); });",
  },
);
