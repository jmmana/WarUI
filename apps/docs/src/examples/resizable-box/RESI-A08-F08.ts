import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A08-F08',
  'Strict Content Security Policy compliance',
  "The shadow tree uses no inline style attributes, so style-src 'self' works.",
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      await s.updateComplete;
      button('Count inline styles', () => {
        const inline = s.shadowRoot!.querySelectorAll('[style]').length;
        log(`elements with a style attribute: ${inline}`);
      });
    },
    code: "await s.updateComplete;\nbutton('Count inline styles', () => {\n  const inline = s.shadowRoot!.querySelectorAll('[style]').length;\n  log(`elements with a style attribute: ${inline}`);\n});",
  },
);
