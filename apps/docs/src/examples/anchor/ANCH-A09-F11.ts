import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A09-F11',
  'Deterministic output and fake time',
  'An injected clock and fixed language give repeatable output.',
  {
    setup: async ({ d, log, button }) => {
      d.clock = () => 0;
      d.lang = 'en-GB';
      d.timeZone = 'UTC';
      d.items = [{ id: 'usage', label: 'Snapshot', date: 0 }];
      button('Click and read the stamp', async () => {
        await d.goTo('usage');
        log(`at: ${d.eventLog.at(-1)?.at}`);
      });
    },
    code: "d.clock = () => 0;\nd.lang = 'en-GB';\nd.timeZone = 'UTC';\nd.items = [{ id: 'usage', label: 'Snapshot', date: 0 }];\nbutton('Click and read the stamp', async () => { await d.goTo('usage'); log(`at: ${d.eventLog.at(-1)?.at}`); });",
  },
);
