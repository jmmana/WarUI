import { warImageViewerExample } from '../../lib/image-viewer-example.js';
import { picture } from '../../lib/sample-pictures.js';
import { sampleJpeg, gigapixelSource } from '../../lib/image-viewer-samples.js';

export default warImageViewerExample(
  'IMAG2-A01-F03',
  'Image orientation and EXIF',
  'Phone photos stored sideways open upright; one button shows them as stored.',
  {
    setup: async ({ s, doc, button, log }) => {
      const make = (label: string, color: string, orientation: number) =>
        sampleJpeg(doc, label, color, { orientation });
      const urls = await Promise.all([
        make('plain', '#2a9d8f', 1),
        make('rot90', '#e76f51', 6),
        make('upside down', '#457b9d', 3),
        make('mirrored', '#8d6bb8', 2),
      ]);
      s.items = urls.map((src, i) => ({
        src,
        alt: [
          'Upright',
          'Stored rotated 90',
          'Stored upside down',
          'Stored mirrored',
        ][i],
      }));
      button('Respect orientation: on', () => {
        s.respectOrientation = !s.respectOrientation;
        log(`respectOrientation = ${s.respectOrientation}`);
      });
      button('Next photo', () => s.next());
    },
    code: 's.respectOrientation = false; // show the photo as stored, ignoring its EXIF orientation',
  },
);
