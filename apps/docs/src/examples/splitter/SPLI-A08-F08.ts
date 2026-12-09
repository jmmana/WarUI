import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A08-F08',
  'Colour scales and categorical palettes',
  'palette gives each pane header its own stripe colour.',
  {
    setup: ({ s, log, button, el }) => {
      s.replaceChildren(
        ...['Nav', 'Main', 'Info'].map((name) =>
          el('div', `${name} content`, {
            'data-title': name,
            'data-min': '60px',
            'data-collapsible': '',
          }),
        ),
      );
      for (const palette of ['okabe-ito', 'viridis'])
        button(palette, async () => {
          s.palette = palette;
          await s.updateComplete;
          log(s.swatches(3).join(' '));
        });
    },
    code: "s.replaceChildren(...['Nav', 'Main', 'Info'].map((name) => el('div', `${name} content`, { 'data-title': name, 'data-min': '60px', 'data-collapsible': '' })));\nfor (const palette of ['okabe-ito', 'viridis']) button(palette, async () => { s.palette = palette; await s.updateComplete; log(s.swatches(3).join(' ')); });",
  },
);
