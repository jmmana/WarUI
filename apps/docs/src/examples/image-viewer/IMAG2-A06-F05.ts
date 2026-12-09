import { warImageViewerExample } from '../../lib/image-viewer-example.js';
import { picture } from '../../lib/sample-pictures.js';
import { sampleJpeg, gigapixelSource } from '../../lib/image-viewer-samples.js';

export default warImageViewerExample(
  'IMAG2-A06-F05',
  'Metadata reading',
  'Reads size, format, camera, time and location from the file itself; private fields can be hidden before sharing.',
  {
    setup: async ({ s, doc, button }) => {
      s.metadataFields = 'format bytes width height camera taken location';
      s.items = [
        {
          src: await sampleJpeg(doc, 'with GPS', '#457b9d', {
            make: 'Acme',
            model: 'X1',
            lat: 40.5,
            lon: -3.25,
          }),
          alt: 'Photo with metadata',
        },
        { src: picture('No EXIF', 40), alt: 'Drawing without metadata' },
      ];
      button(
        'Hide private fields: off',
        () => (s.hidePrivate = !s.hidePrivate),
      );
    },
    code: "s.metadataFields = 'format camera location'; s.hidePrivate = true;\nconsole.log(await s.readMetadata());",
  },
);
