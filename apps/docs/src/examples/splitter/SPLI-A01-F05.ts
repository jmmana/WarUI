import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A01-F05',
  'Pane sizes: pixels, percent and flex',
  'Sizes can be pixels, percentages, rem or fr shares, mixed freely.',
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
      for (const set of [
        ['150px', '1fr', '2fr'],
        ['20%', '60%', '20%'],
        ['10rem', '1fr', '120px'],
      ])
        button(set.join(' '), async () => {
          s.setSizes(set);
          await s.updateComplete;
          sizes();
        });
    },
    code: "const sizes = () => log(`${s.getState().orientation}: ${s.getState().pixels.join(' | ')} px`);\ns.replaceChildren(...['Nav', 'Main', 'Info'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-min': '60px', 'data-collapsible': '' })));\nfor (const set of [['150px', '1fr', '2fr'], ['20%', '60%', '20%'], ['10rem', '1fr', '120px']]) button(set.join(' '), async () => { s.setSizes(set); await s.updateComplete; sizes(); });",
  },
);
