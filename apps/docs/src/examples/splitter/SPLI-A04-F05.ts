import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A04-F05',
  'Minimum content protection',
  'data-min="content" will not let a pane become narrower than what is in it.',
  {
    setup: ({ s, log, button, el }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      const wide = s.firstElementChild!;
      wide.setAttribute('data-min', 'content');
      wide.replaceChildren(
        el('pre', 'a-very-long-identifier-that-must-not-be-cut'),
      );
      button('Push left', async () => {
        s.nudge(0, -1000);
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\nconst wide = s.firstElementChild!;\nwide.setAttribute('data-min', 'content');\nwide.replaceChildren(el('pre', 'a-very-long-identifier-that-must-not-be-cut'));\nbutton('Push left', async () => { s.nudge(0, -1000); await s.updateComplete; sizes(); });",
  },
);
