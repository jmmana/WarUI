import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A02-F04',
  'Minimum and maximum zoom',
  'min-zoom and max-zoom bound every way of zooming.',
  {
    attributes: [
      ['min-zoom', '1'],
      ['max-zoom', '3'],
    ],
    setup: ({ s, log, button }) => {
      button('Ask for 100x', () => {
        s.setView({ zoom: 100 });
        log(`zoom ${s.zoom}`);
      });
      button('Ask for 0.1x', () => {
        s.setView({ zoom: 0.1 });
        log(`zoom ${s.zoom}`);
      });
    },
    code: "button('Ask for 100x', () => { s.setView({ zoom: 100 }); log(`zoom ${s.zoom}`); });\nbutton('Ask for 0.1x', () => { s.setView({ zoom: 0.1 }); log(`zoom ${s.zoom}`); });",
  },
);
