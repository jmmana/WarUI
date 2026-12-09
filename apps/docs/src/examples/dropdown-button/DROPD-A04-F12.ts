import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A04-F12',
  'Analytics-free hooks',
  'Counts and an event log stay in the page; nothing is sent anywhere.',
  {
    setup: ({ d, log, button }) => {
      button('Read local statistics', () => log(d.getStats()));
      button('Read event log', () =>
        log(d.eventLog.map((entry) => entry.type)),
      );
    },
    code: "button('Read local statistics', () => log(d.getStats()));\nbutton('Read event log', () => log(d.eventLog.map((entry) => entry.type)));",
  },
);
