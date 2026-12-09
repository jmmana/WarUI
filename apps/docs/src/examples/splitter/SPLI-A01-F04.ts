import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F04',
  'Nested splitters',
  'A pane can hold another splitter with its own orientation.',
  {
    setup: ({ s, log, button, make }) => {
      const inner = make({ label: 'Inner', orientation: 'vertical' });
      inner.dataset.title = 'Work area';
      s.lastElementChild!.replaceWith(inner);
      button('Outer divider', async () => {
        s.nudge(0, 40);
        await s.updateComplete;
        log(`outer ${s.getState().pixels.join('|')}`);
      });
      button('Inner divider', async () => {
        inner.nudge(0, 30);
        await inner.updateComplete;
        log(
          `inner (${inner.getState().orientation}) ${inner.getState().pixels.join('|')}`,
        );
      });
    },
    code: "const inner = make({ label: 'Inner', orientation: 'vertical' });\ninner.dataset.title = 'Work area';\ns.lastElementChild!.replaceWith(inner);\nbutton('Outer divider', async () => { s.nudge(0, 40); await s.updateComplete; log(`outer ${s.getState().pixels.join('|')}`); });\nbutton('Inner divider', async () => { inner.nudge(0, 30); await inner.updateComplete; log(`inner (${inner.getState().orientation}) ${inner.getState().pixels.join('|')}`); });",
  },
);
