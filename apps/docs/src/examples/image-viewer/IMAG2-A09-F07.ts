import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A09-F07',
  'Plural-aware messages',
  'Counts use the plural form of the language.',
  {
    setup: ({ s, log, button }) => {
      button('Count', () => {
        for (const locale of ['en', 'es']) {
          s.locale = locale;
          for (const count of [1, 3]) log(s.text('viewerImages', { count }));
        }
      });
    },
    code: "button('Count', () => { for (const locale of ['en', 'es']) { s.locale = locale; for (const count of [1, 3]) log(s.text('viewerImages', { count })); } });",
  },
);
