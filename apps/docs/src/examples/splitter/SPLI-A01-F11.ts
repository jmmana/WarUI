import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F11',
  'Hidden and conditional panes',
  'The hidden attribute removes a pane from the layout and gives it back.',
  {
    setup: ({ s, log, button, el }) => {
      const sizes = () =>
        log(
          `${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`,
        );
      s.replaceChildren(
        ...['Nav', 'Main', 'Info'].map((name) =>
          el('div', `${name} content`, {
            'data-title': name,
            'data-min': '60px',
            'data-collapsible': '',
          }),
        ),
      );
      button('Hide Info', async () => {
        (s.children[2] as HTMLElement).hidden = true;
        await new Promise((done) => setTimeout(done, 50));
        sizes();
      });
      button('Show Info', async () => {
        (s.children[2] as HTMLElement).hidden = false;
        await new Promise((done) => setTimeout(done, 50));
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['Nav', 'Main', 'Info'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-min': '60px', 'data-collapsible': '' })));\nbutton('Hide Info', async () => { (s.children[2] as HTMLElement).hidden = true; await new Promise((done) => setTimeout(done, 50)); sizes(); });\nbutton('Show Info', async () => { (s.children[2] as HTMLElement).hidden = false; await new Promise((done) => setTimeout(done, 50)); sizes(); });",
  },
);
