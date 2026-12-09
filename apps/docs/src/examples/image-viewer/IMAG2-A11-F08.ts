import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A11-F08',
  'Empty, loading and invalid data states',
  'Designed states for loading, errors with retry, and invalid data.',
  {
    setup: ({ s, button }) => {
      button('Loading', () => {
        s.loading = true;
      });
      button('Error', () => {
        s.loading = false;
        s.error = 'Could not load.';
      });
      button('Recover', () => {
        s.loading = false;
        s.retry();
      });
    },
    code: "button('Loading', () => { s.loading = true; });\nbutton('Error', () => { s.loading = false; s.error = 'Could not load.'; });\nbutton('Recover', () => { s.loading = false; s.retry(); });",
  },
);
