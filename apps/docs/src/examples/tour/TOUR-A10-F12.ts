import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A10-F12',
  'Testing utilities per framework',
  'State can be arranged, acted on and read in a test without internal markup.',
  {
    setup: ({ s, log, button, show }) => {
      button('Arrange', () => show());
      button('Act', () => {
        if (!s.next()) s.start();
      });
      button('Assert', () => log(s.getState()));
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
    code: "button('Arrange', () => show());\nbutton('Act', () => { if (!s.next()) s.start(); });\nbutton('Assert', () => log(s.getState()));\nbutton('Event log', () => log(s.getEventLog().slice(-4).map((entry) => entry.type).join(', ')));",
  },
);
