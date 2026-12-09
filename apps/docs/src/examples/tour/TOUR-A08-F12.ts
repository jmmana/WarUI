import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F12',
  'Token export and strict style policies',
  'exportTokens() returns every token as CSS text, a nonce can be set, and the styles are constructed stylesheets rather than inline style tags.',
  {
    setup: ({ s, log, button, show }) => {
      s.nonce = 'abc123';
      show();
      button('Export tokens', () => {
        const css = s.exportTokens();
        log(`${css.split('\n').length} lines: ${css.slice(0, 100)}`);
      });
      button('Style policy', () =>
        log(
          `${s.shadowRoot!.querySelectorAll('style').length} style tags, ${s.shadowRoot!.adoptedStyleSheets.length} adopted sheets, nonce ${s.nonce}`,
        ),
      );
    },
    code: "s.nonce = 'abc123';\nbutton('Export tokens', () => { const css = s.exportTokens(); log(`${css.split('\\n').length} lines: ${css.slice(0, 100)}`); });\nbutton('Style policy', () => log(`${s.shadowRoot!.querySelectorAll('style').length} style tags, ${s.shadowRoot!.adoptedStyleSheets.length} adopted sheets, nonce ${s.nonce}`));",
  },
);
