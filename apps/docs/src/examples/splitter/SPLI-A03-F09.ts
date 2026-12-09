import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F09',
  'Closing and reopening panes',
  'close() removes a pane and leaves a button to bring it back.',
  {
    setup: ({ s, log, button, el }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.replaceChildren(
        ...['Files', 'Editor', 'Output'].map((name) =>
          el('div', `${name} content`, {
            'data-title': name,
            'data-closable': '',
            'data-min': '60px',
          }),
        ),
      );
      button('Close Output', async () => {
        s.close(2);
        await s.updateComplete;
        sizes();
      });
      button('Reopen', async () => {
        s.reopen(2);
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['Files', 'Editor', 'Output'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-closable': '', 'data-min': '60px' })));\nbutton('Close Output', async () => { s.close(2); await s.updateComplete; sizes(); });\nbutton('Reopen', async () => { s.reopen(2); await s.updateComplete; sizes(); });",
  },
);
