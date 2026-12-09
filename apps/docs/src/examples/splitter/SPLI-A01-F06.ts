import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F06',
  'Minimum and maximum sizes',
  'data-min and data-max stop the divider.',
  {
    setup: ({ s, log, button }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.firstElementChild!.setAttribute('data-max', '300px');
      button('Push far left', async () => {
        s.nudge(0, -2000);
        await s.updateComplete;
        sizes();
      });
      button('Push far right', async () => {
        s.nudge(0, 2000);
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.firstElementChild!.setAttribute('data-max', '300px');\nbutton('Push far left', async () => { s.nudge(0, -2000); await s.updateComplete; sizes(); });\nbutton('Push far right', async () => { s.nudge(0, 2000); await s.updateComplete; sizes(); });",
  },
);
