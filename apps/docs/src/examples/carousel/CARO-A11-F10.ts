import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A11-F10',
  'Strict Content Security Policy (CSP) compliance (zero inline styles/scripts)',
  'Styles are constructed stylesheets and values are set through the style API, with no style or script tags. nonce is accepted for hosts that need it.',
  {
    setup: ({ s, log, button }) => {
      button('Count tags', () =>
        log(
          `style tags ${s.shadowRoot!.querySelectorAll('style').length}, script tags ${s.shadowRoot!.querySelectorAll('script').length}, adopted sheets ${s.shadowRoot!.adoptedStyleSheets.length}`,
        ),
      );
    },
    code: "button('Count tags', () => log(`style tags ${s.shadowRoot!.querySelectorAll('style').length}, script tags ${s.shadowRoot!.querySelectorAll('script').length}, adopted sheets ${s.shadowRoot!.adoptedStyleSheets.length}`));",
  },
);
