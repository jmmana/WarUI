import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A03-F10',
  'Locked regions and fixed panes',
  'A data-fixed pane keeps its size when others move.',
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
      s.children[0]!.setAttribute('data-fixed', '');
      s.children[0]!.setAttribute('data-size', '140px');
      button('Move divider 1', async () => {
        s.nudge(0, 80);
        await s.updateComplete;
        sizes();
      });
      button('Move divider 2', async () => {
        s.nudge(1, 80);
        await s.updateComplete;
        sizes();
      });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['Nav', 'Main', 'Info'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-min': '60px', 'data-collapsible': '' })));\ns.children[0]!.setAttribute('data-fixed', '');\ns.children[0]!.setAttribute('data-size', '140px');\nbutton('Move divider 1', async () => { s.nudge(0, 80); await s.updateComplete; sizes(); });\nbutton('Move divider 2', async () => { s.nudge(1, 80); await s.updateComplete; sizes(); });",
  },
);
