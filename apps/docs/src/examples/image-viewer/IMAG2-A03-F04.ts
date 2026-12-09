import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A03-F04',
  'Slideshow',
  'The slideshow advances on an interval and can be paused.',
  {
    attributes: [
      ['interval', '1000'],
      ['tools', 'previous play next'],
    ],
    setup: ({ s, button }) => {
      button('Play', () => s.play());
      button('Pause', () => s.pause());
    },
    code: "button('Play', () => s.play());\nbutton('Pause', () => s.pause());",
  },
);
