import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A09-F10',
  'Test hooks and stable selectors',
  'test-id, getState() and the event log are stable hooks.',
  {
    setup: ({ d, log, button }) => {
      d.testId = 'contents';
      button('getState()', () => log(d.getState()));
      button('eventLog', () => log(d.eventLog.map((entry) => entry.type)));
    },
    code: "d.testId = 'contents';\nbutton('getState()', () => log(d.getState()));\nbutton('eventLog', () => log(d.eventLog.map((entry) => entry.type)));",
  },
);
