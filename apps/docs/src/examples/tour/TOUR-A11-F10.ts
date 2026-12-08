import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A11-F10',
  'Test hooks and stable selectors',
  'A stable test id, a state snapshot and an event log.',
  {
    setup: ({ s, stage, log, button, show }) => {
      s.testid = 'subject';
      show();
      button('Query by test id', () =>
        log(
          `found: ${Boolean(stage.querySelector('[data-testid="subject"]'))}`,
        ),
      );
      button('Snapshot', () => log(s.getState()));
      button('Event log', () =>
        log(
          s
            .getEventLog()
            .slice(-4)
            .map((entry) => entry.type)
            .join(', '),
        ),
      );
    },
    code: "s.testid = 'subject';\nshow();\nbutton('Query by test id', () => log(`found: ${Boolean(stage.querySelector('[data-testid=\"subject\"]'))}`));\nbutton('Snapshot', () => log(s.getState()));\nbutton('Event log', () => log(s.getEventLog().slice(-4).map((entry) => entry.type).join(', ')));",
  },
);
