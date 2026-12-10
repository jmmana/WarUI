import { warResizableBoxExample } from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A05-F12',
  'Dev-mode accessibility warning for unlabeled or unbounded boxes',
  'getConfigDiagnostics lists configuration problems as data, and the same problems are reported once in development.',
  {
    setup: ({ s, log, button }) => {
      const show = () => {
        const found = s.getConfigDiagnostics();
        log(
          found.length
            ? found.map((d) => `${d.code}: ${d.message}`).join('\n')
            : 'no problems',
        );
      };
      button('Diagnose', show);
      button('Fix it', () => {
        s.label = 'Preview';
        s.minWidth = 120;
        s.maxWidth = 600;
        show();
      });
      s.addEventListener('war-dev-warning', (event) =>
        log(`war-dev-warning ${(event as CustomEvent).detail.code}`),
      );
    },
    code: 'box.getConfigDiagnostics(); // [{ code: "no-label", message: "..." }]',
  },
);
