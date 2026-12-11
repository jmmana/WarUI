import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F24',
  'Adopted stylesheets and CSP compatibility',
  'Styles are adopted constructable stylesheets and positions use custom properties, so no inline style attribute is needed under a strict CSP.',
  {
    code: "// no style-src 'unsafe-inline' needed",
    async setup({ s, log }) {
      await s.updateComplete;
      log('adopted sheets: ' + (s.shadowRoot!.adoptedStyleSheets?.length ?? 0));
      log('host style attribute: ' + s.hasAttribute('style'));
      log(
        'tiles with style attribute inside the host: ' +
          s.querySelectorAll('[style]').length,
      );
    },
  },
);
