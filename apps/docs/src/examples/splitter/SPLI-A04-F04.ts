import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A04-F04',
  'Container queries and nesting',
  'Each splitter reacts to its own width, so a nested one stacks when its pane is narrow.',
  {
    setup: ({ s, log, button, make }) => {
      const inner = make({ label: 'Inner', 'stack-below': '300' });
      s.lastElementChild!.replaceWith(inner);
      const report = () =>
        log(
          `outer ${s.getState().orientation}, inner ${inner.getState().orientation}`,
        );
      button('Squeeze the inner pane', async () => {
        s.setSizes(['70%', '30%']);
        await new Promise((done) => setTimeout(done, 200));
        report();
      });
      button('Give it room', async () => {
        s.setSizes(['20%', '80%']);
        await new Promise((done) => setTimeout(done, 200));
        report();
      });
    },
    code: "const inner = make({ label: 'Inner', 'stack-below': '300' });\ns.lastElementChild!.replaceWith(inner);\nconst report = () => log(`outer ${s.getState().orientation}, inner ${inner.getState().orientation}`);\nbutton('Squeeze the inner pane', async () => { s.setSizes(['70%', '30%']); await new Promise((done) => setTimeout(done, 200)); report(); });\nbutton('Give it room', async () => { s.setSizes(['20%', '80%']); await new Promise((done) => setTimeout(done, 200)); report(); });",
  },
);
