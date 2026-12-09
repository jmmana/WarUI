import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A11-F11',
  'Deterministic output and fake time',
  'clock replaces the time stamped on events.',
  {
    setup: ({ s, log, button }) => {
      s.clock = () => 1_000;
      button('Move', () => {
        s.nudge(0, 20);
      });
      button('Event times', () =>
        log(
          s
            .getEventLog()
            .slice(-3)
            .map((e) => `${e.type}@${e.at}`)
            .join(', '),
        ),
      );
    },
    code: "s.clock = () => 1_000;\nbutton('Move', () => { s.nudge(0, 20); });\nbutton('Event times', () => log(s.getEventLog().slice(-3).map((e) => `${e.type}@${e.at}`).join(', ')));",
  },
);
