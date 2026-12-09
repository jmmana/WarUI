import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A05-F08',
  'Delete and restore',
  'Deleted images are hidden and can be restored.',
  {
    setup: async ({ s, log, button }) => {
      let last = '';
      button('Delete current', () => {
        last = s.current!.src;
        s.mark({ deleted: true });
      });
      button('Restore', () => s.mark({ deleted: false }, last));
      button('Count', async () => {
        await s.updateComplete;
        log(`${s.shown.length} images`);
      });
    },
    code: "let last = '';\nbutton('Delete current', () => { last = s.current!.src; s.mark({ deleted: true }); });\nbutton('Restore', () => s.mark({ deleted: false }, last));\nbutton('Count', async () => { await s.updateComplete; log(`${s.shown.length} images`); });",
  },
);
