import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F10',
  'Branding and watermark',
  'A watermark sits over the image and parts take your brand.',
  {
    attributes: [['watermark', '© Your studio']],
    setup: ({ stage, el }) => {
      stage.append(
        el(
          'style',
          'war-image-viewer::part(watermark) { font: 700 1.5rem serif; rotate: -8deg }',
        ),
      );
    },
    code: "stage.append(el('style', 'war-image-viewer::part(watermark) { font: 700 1.5rem serif; rotate: -8deg }'));",
  },
);
