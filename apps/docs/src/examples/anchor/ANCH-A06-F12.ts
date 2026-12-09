import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A06-F12',
  'Token export and strict style policies',
  'exportTokens() lists the tokens; styles are adopted sheets.',
  {
    setup: ({ d, log, button }) => {
      d.style.setProperty('--war-anchor-indent', '1rem');
      button('exportTokens()', () =>
        log(d.exportTokens()['--war-anchor-indent']),
      );
      button('Check styles', () =>
        log(
          `style tags: ${d.shadowRoot!.querySelectorAll('style').length}, adopted sheets: ${d.shadowRoot!.adoptedStyleSheets?.length ?? 0}`,
        ),
      );
    },
    code: "d.style.setProperty('--war-anchor-indent', '1rem');\nbutton('exportTokens()', () => log(d.exportTokens()['--war-anchor-indent']));\nbutton('Check styles', () => log(`style tags: ${d.shadowRoot!.querySelectorAll('style').length}, adopted sheets: ${d.shadowRoot!.adoptedStyleSheets?.length ?? 0}`));",
  },
);
