import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A06-F12',
  'Printing and exporting sets',
  'Print the whole set, one image per page, or export the list.',
  {
    setup: ({ s, log, button }) => {
      button('Print all', () => s.print(s.shown));
      button('Export list', () =>
        log(
          JSON.stringify(s.shown.map((i) => ({ name: i.alt, album: i.album }))),
        ),
      );
    },
    code: "button('Print all', () => s.print(s.shown));\nbutton('Export list', () => log(JSON.stringify(s.shown.map((i) => ({ name: i.alt, album: i.album })))));",
  },
);
