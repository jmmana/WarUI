import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F11',
  'Deterministic output and fake time',
  'An injected clock and a fixed language give the same output everywhere.',
  {
    setup: async ({ d, log, button }) => {
      d.clock = () => Date.UTC(2027, 0, 1);
      d.lang = 'en-GB';
      d.timeZone = 'UTC';
      d.items = [
        { id: 'a', label: 'Snapshot', date: d.clock(), amount: 1000.5 },
      ];
      button('Log the clock stamp', async () => {
        await d.show();
        log(d.eventLog.at(-1)?.at);
      });
    },
    code: "d.clock = () => Date.UTC(2027, 0, 1);\nd.lang = 'en-GB';\nd.timeZone = 'UTC';\nd.items = [{ id: 'a', label: 'Snapshot', date: d.clock(), amount: 1000.5 }];\nbutton('Log the clock stamp', async () => { await d.show(); log(d.eventLog.at(-1)?.at); });",
  },
);
