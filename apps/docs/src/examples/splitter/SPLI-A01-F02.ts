import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F02',
  'Many panes in a row',
  'Any number of children share the row, each divider moving its neighbours.',
  {
    setup: ({ s, log, button, el }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.replaceChildren(
        ...['One', 'Two', 'Three', 'Four', 'Five'].map((name) =>
          el('div', name, { 'data-title': name }),
        ),
      );
      button('Read sizes', sizes);
      button('Move divider 3', async () => {
        s.nudge(2, 60);
        await s.updateComplete;
        sizes();
      });
      button('Add a pane', async () => {
        s.append(el('div', 'New', { 'data-title': 'New' }));
        await new Promise((done) => setTimeout(done, 50));
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['One', 'Two', 'Three', 'Four', 'Five'].map((name) => el('div', name, { 'data-title': name })));\nbutton('Read sizes', sizes);\nbutton('Move divider 3', async () => { s.nudge(2, 60); await s.updateComplete; sizes(); });\nbutton('Add a pane', async () => { s.append(el('div', 'New', { 'data-title': 'New' })); await new Promise((done) => setTimeout(done, 50)); sizes(); });",
  },
);
