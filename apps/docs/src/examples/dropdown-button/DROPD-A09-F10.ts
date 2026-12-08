import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A09-F10',
  'Test hooks and stable selectors',
  'testId, getState() and the event log give tests stable hooks.',
  {
    setup: ({ d, log, button }) => {
      d.testId = 'actions-menu';
      d.dataset.testid = 'actions';
      button('Read state', () => log(d.getState()));
      button('Read events', () => log(d.eventLog.map((entry) => entry.type)));
    },
    code: "d.testId = 'actions-menu';\nd.dataset.testid = 'actions';\nbutton('Read state', () => log(d.getState()));\nbutton('Read events', () => log(d.eventLog.map((entry) => entry.type)));",
  },
);
