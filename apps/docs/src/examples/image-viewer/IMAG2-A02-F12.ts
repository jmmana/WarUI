import { warImageViewerExample } from '../../lib/image-viewer-example.js';
import { picture } from '../../lib/sample-pictures.js';

export default warImageViewerExample(
  'IMAG2-A02-F12',
  'Pixel inspection',
  'Move over the picture to read coordinates and colour; a pixel grid appears at high zoom, and values can be copied.',
  {
    setup: ({ s, button, log }) => {
      s.inspector = true;
      s.pixelGrid = true;
      s.maxZoom = 16;
      s.items = [
        {
          src: picture('Pixels', 200, { width: 160, height: 100 }),
          alt: 'Small picture',
        },
      ];
      s.rendering = 'pixelated';
      button('Zoom 8x', () => s.setView({ zoom: 8 }));
      button('Read pixel (10, 10)', () =>
        log(s.readPixel(10, 10) ?? 'colour not readable'),
      );
    },
    code: 's.inspector = true; s.pixelGrid = true;\nconsole.log(s.readPixel(10, 10)); // { x, y, hex, css }',
  },
);
