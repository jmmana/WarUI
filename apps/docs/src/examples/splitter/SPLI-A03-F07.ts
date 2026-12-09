import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F07',
  'Maximise and restore a pane',
  'A pane can fill the splitter and return.',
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
      button('Maximise Editor', async () => {
        s.maximize(1);
        await s.updateComplete;
        sizes();
      });
      button('Restore', async () => {
        s.unmaximize();
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['Files', 'Editor', 'Output'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-closable': '', 'data-min': '60px' })));\nbutton('Maximise Editor', async () => { s.maximize(1); await s.updateComplete; sizes(); });\nbutton('Restore', async () => { s.unmaximize(); await s.updateComplete; sizes(); });",
  },
);
