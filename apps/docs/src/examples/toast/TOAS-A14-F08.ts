import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A14-F08',
  title: 'Strict CSP: no inline styles',
  description: 'Styles go through the CSSOM, never a style attribute.',
  expectedBehavior:
    'The check counts style attributes in the region; there are none, and the toast is still positioned and themed.',

  code: "// Content-Security-Policy: style-src 'self'; script-src 'self'",
  run({ toast, button, log, region }) {
    button('Show toast and audit', () => {
      toast('Strict CSP ready', { duration: 0 });
      setTimeout(() => {
        const inline =
          region.shadowRoot?.querySelectorAll('[style]').length ?? 0;
        const sheets = region.shadowRoot?.adoptedStyleSheets.length ?? 0;
        log(
          `style attributes in markup: ${region.shadowRoot?.innerHTML.includes(' style="') ? 'found' : 'none'}`,
        );
        log(
          `elements with CSSOM styles: ${inline}; adopted stylesheets: ${sheets}`,
        );
      }, 50);
    });
  },
});
