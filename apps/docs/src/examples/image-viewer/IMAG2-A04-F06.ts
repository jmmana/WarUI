import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F06',
  'Share and copy actions',
  'Share uses the system sheet, or copies the address.',
  {
    attributes: [['tools', 'previous next share']],
    setup: async ({ s, log, button }) => {
      button('Share', async () => log((await s.share()).slice(0, 60)));
    },
    code: "button('Share', async () => log((await s.share()).slice(0, 60)));",
  },
);
