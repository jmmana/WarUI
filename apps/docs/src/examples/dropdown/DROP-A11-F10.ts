import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A11-F10',
  'Test hooks and stable selectors',
  'Snapshot the state and the event log.',
  {
    attributes: [['test-id', 'file-menu']],
    setup: ({ drop, log, button }) => {
      button('Snapshot', () =>
        log(
          `${JSON.stringify(drop.getState())}\n${drop.eventLog.map((e) => e.type).join(', ')}`,
        ),
      );
    },
    code: "button('Snapshot', () => log(`${JSON.stringify(drop.getState())}\\n${drop.eventLog.map((e) => e.type).join(', ')}`));",
  },
);
