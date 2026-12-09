import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A10-F12',
  'Testing utilities per framework',
  'State can be arranged, acted on and read in a test without internal markup.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      button('Arrange', () => {
        s.reset();
      });
      button('Act', () => {
        s.nudge(0, 25);
      });
      button('Assert', async () => {
        await s.updateComplete;
        sizes();
        log(
          s
            .getEventLog()
            .slice(-3)
            .map((e) => e.type)
            .join(', '),
        );
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nbutton('Arrange', () => { s.reset(); });\nbutton('Act', () => { s.nudge(0, 25); });\nbutton('Assert', async () => { await s.updateComplete; sizes(); log(s.getEventLog().slice(-3).map((e) => e.type).join(', ')); });",
  },
);
