import { warSignaturePadExample } from '../../lib/signature-pad-example.js';

export default warSignaturePadExample(
  'SIGN-A11-F10',
  'Test hooks and stable selectors',
  'testid, getState() and the event log help end-to-end tests.',
  {
    attributes: [['testid', 'under-test']],
    setup: async ({ s, log, button }) => {
      button('Sign', () => {
        s.addStroke([
          [60, 130],
          [120, 40],
          [180, 140],
          [260, 70],
          [340, 120],
          [420, 90],
        ]);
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
    code: "button('Sign', () => { s.addStroke([[60, 130], [120, 40], [180, 140], [260, 70], [340, 120], [420, 90]]); });\nbutton('Inspect', async () => { await s.updateComplete; log(`${s.getAttribute('data-testid')} ${JSON.stringify(s.getState())} ${s.getEventLog().map((e) => e.type).slice(-3).join()}`); });",
  },
);
