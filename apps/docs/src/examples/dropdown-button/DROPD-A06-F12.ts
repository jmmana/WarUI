import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F12',
  'Token export and strict style policies',
  'exportTokens() lists the tokens; styles are adopted sheets, not injected style tags.',
  {
    setup: ({ d, log, button }) => {
      d.style.setProperty('--war-dropdown-button-radius', '4px');
      button('exportTokens()', () =>
        log(d.exportTokens()['--war-dropdown-button-radius']),
      );
      button('Check styles', () =>
        log(
          `style elements: ${d.shadowRoot!.querySelectorAll('style').length}, adopted sheets: ${d.shadowRoot!.adoptedStyleSheets?.length ?? 0}`,
        ),
      );
    },
    code: "d.style.setProperty('--war-dropdown-button-radius', '4px');\nbutton('exportTokens()', () => log(d.exportTokens()['--war-dropdown-button-radius']));\nbutton('Check styles', () => log(`style elements: ${d.shadowRoot!.querySelectorAll('style').length}, adopted sheets: ${d.shadowRoot!.adoptedStyleSheets?.length ?? 0}`));",
  },
);
