import { warAppBarExample } from '../../lib/app-bar-example.js';

export default warAppBarExample(
  'APPB-A11-F08',
  'Strict CSP compliance',
  'The bar renders no inline style attributes inside its shadow tree.',
  {
    attributes: [
      ['show-search', true],
      ['hide-on-scroll', true],
    ],
    setup: ({ bar, log, button }) => {
      button('Count inline styles', () => {
        const inline = bar.shadowRoot!.querySelectorAll('[style]').length;
        log(`elements with a style attribute: ${inline}`);
      });
    },
    code: "button('Count inline styles', () => {\n  const inline = bar.shadowRoot!.querySelectorAll('[style]').length;\n  log(`elements with a style attribute: ${inline}`);\n});",
  },
);
