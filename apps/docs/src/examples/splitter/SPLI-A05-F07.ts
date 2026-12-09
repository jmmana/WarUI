import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A05-F07',
  'Events and imperative API',
  'Every change has an event, and getState() and getEventLog() read them back.',
  {
    setup: ({ s, log, button }) => {
      button('Move', () => {
        s.nudge(0, 30);
      });
      button('getState()', () => log(s.getState()));
      button('Event log', () =>
        log(
          s
            .getEventLog()
            .slice(-5)
            .map((entry) => entry.type)
            .join(', '),
        ),
      );
    },
    code: "button('Move', () => { s.nudge(0, 30); });\nbutton('getState()', () => log(s.getState()));\nbutton('Event log', () => log(s.getEventLog().slice(-5).map((entry) => entry.type).join(', ')));",
  },
);
