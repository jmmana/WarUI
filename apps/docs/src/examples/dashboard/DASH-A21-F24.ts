import { liveDashboard } from '../../lib/dashboard-live.js';

export default liveDashboard(
  'DASH-A21-F24',
  'Adopted stylesheets and CSP compatibility',
  'Styles are adopted constructable stylesheets. styleInjection can use a style tag with styleNonce instead, or none with your own file in styleHref; positions are always set as properties.',
  {
    code: "el.styleInjection = 'style-tag';\nel.styleNonce = 'r4nd0m';\n\n// With a file of your own, written from getDashboardStylesheet():\nel.styleInjection = 'none';\nel.styleHref = '/dashboard.css';",
    async setup({ s, log, select, toggle }) {
      const report = () =>
        void s.updateComplete.then(() => {
          const root = s.shadowRoot!;
          log(
            `adopted ${root.adoptedStyleSheets.length}, style tags ${root.querySelectorAll('style').length}, links ${root.querySelectorAll('link').length}`,
          );
        });
      toggle('Provide nonce', false, (on) => {
        s.styleNonce = on ? 'docs-nonce' : '';
        report();
      });
      select('Injection', ['adopted', 'style-tag', 'none'], 'adopted', (v) => {
        s.styleInjection = v as 'adopted';
        report();
      });
      report();
    },
  },
);
