import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A08-F12',
  'Token export and strict style policies',
  'exportTokens() returns the theme as CSS, and styles are constructed stylesheets.',
  {
    setup: ({ s, log, button }) => {
      button('Export tokens', () => log(s.exportTokens().slice(0, 100)));
      button('Style tags', () =>
        log(
          `${s.shadowRoot!.querySelectorAll('style').length} style tags, ${s.shadowRoot!.adoptedStyleSheets.length} adopted sheets`,
        ),
      );
    },
    code: "button('Export tokens', () => log(s.exportTokens().slice(0, 100)));\nbutton('Style tags', () => log(`${s.shadowRoot!.querySelectorAll('style').length} style tags, ${s.shadowRoot!.adoptedStyleSheets.length} adopted sheets`));",
  },
);
