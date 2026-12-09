import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A04-F01',
  'Breakpoint rules',
  'breakpoints change orientation or hide panes by the width of the splitter.',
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
      s.breakpoints = {
        '0': { orientation: 'vertical', hide: [2] },
        '500': { orientation: 'horizontal', hide: [] },
      };
      for (const width of [360, 700])
        button(`${width}px`, async () => {
          s.style.inlineSize = `${width}px`;
          await new Promise((done) => setTimeout(done, 150));
          sizes();
        });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['Nav', 'Main', 'Info'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-min': '60px', 'data-collapsible': '' })));\ns.breakpoints = { '0': { orientation: 'vertical', hide: [2] }, '500': { orientation: 'horizontal', hide: [] } };\nfor (const width of [360, 700]) button(`${width}px`, async () => { s.style.inlineSize = `${width}px`; await new Promise((done) => setTimeout(done, 150)); sizes(); });",
  },
);
