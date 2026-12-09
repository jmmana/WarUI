import { warSplitterExample } from '../../lib/splitter-example.js';

export default warSplitterExample(
  'SPLI-A11-F12',
  'Visual regression and diagnostics',
  'Reduced motion and fixed sizes give the same picture every run, and diagnostics describe it.',
  {
    setup: ({ s, log, button }) => {
      s.motion = 'reduce';
      button('Fixed layout', async () => {
        s.setSizes(['200px', '1fr']);
        await s.updateComplete;
        log(s.getAttribute('data-war-sizes'));
        log(s.getDiagnostics());
      });
    },
    code: "s.motion = 'reduce';\nbutton('Fixed layout', async () => { s.setSizes(['200px', '1fr']); await s.updateComplete; log(s.getAttribute('data-war-sizes')); log(s.getDiagnostics()); });",
  },
);
