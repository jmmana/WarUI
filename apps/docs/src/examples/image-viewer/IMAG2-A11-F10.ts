import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A11-F10',
  'Test hooks and stable selectors',
  'testid, getState() and the event log help end-to-end tests.',
  {
    attributes: [['testid', 'under-test']],
    setup: async ({ s, log, button }) => {
      button('Next image', () => {
        s.loop = true;
        s.next();
      });
      button('Inspect', async () => {
        await s.updateComplete;
        log(
          `${s.getAttribute('data-testid')} ${JSON.stringify(s.getState())} ${s
            .getEventLog()
            .map((e) => e.type)
            .slice(-3)
            .join()}`,
        );
      });
    },
    code: "button('Next image', () => { s.loop = true; s.next(); });\nbutton('Inspect', async () => { await s.updateComplete; log(`${s.getAttribute('data-testid')} ${JSON.stringify(s.getState())} ${s.getEventLog().map((e) => e.type).slice(-3).join()}`); });",
  },
);
