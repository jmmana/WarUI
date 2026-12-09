import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A04-F03',
  'Auto collapse of secondary panes',
  'Below collapse-below, panes with data-priority above 1 collapse and come back when there is room.',
  {
    attributes: [['collapse-below', '600']],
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
      s.children[0]!.setAttribute('data-priority', '2');
      s.children[2]!.setAttribute('data-priority', '3');
      for (const width of [420, 800])
        button(`${width}px`, async () => {
          s.style.inlineSize = `${width}px`;
          await new Promise((done) => setTimeout(done, 150));
          sizes();
        });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['Nav', 'Main', 'Info'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-min': '60px', 'data-collapsible': '' })));\ns.children[0]!.setAttribute('data-priority', '2');\ns.children[2]!.setAttribute('data-priority', '3');\nfor (const width of [420, 800]) button(`${width}px`, async () => { s.style.inlineSize = `${width}px`; await new Promise((done) => setTimeout(done, 150)); sizes(); });",
  },
);
