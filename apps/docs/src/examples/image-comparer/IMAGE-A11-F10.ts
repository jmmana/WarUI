import { warImageComparerExample } from '../../lib/image-comparer-example.js';

export default warImageComparerExample(
  'IMAGE-A11-F10',
  'Test hooks and stable selectors',
  'testid, getState() and the event log help end-to-end tests.',
  {
    attributes: [['testid', 'under-test']],
    setup: async ({ s, log, button }) => {
      button('Move divider', () => {
        s.setPosition(s.position === 70 ? 30 : 70);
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
    code: "button('Move divider', () => { s.setPosition(s.position === 70 ? 30 : 70); });\nbutton('Inspect', async () => { await s.updateComplete; log(`${s.getAttribute('data-testid')} ${JSON.stringify(s.getState())} ${s.getEventLog().map((e) => e.type).slice(-3).join()}`); });",
  },
);
