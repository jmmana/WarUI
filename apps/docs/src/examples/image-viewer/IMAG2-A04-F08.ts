import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A04-F08',
  'Information panel',
  'The information panel lists name, date, tags and your metadata.',
  {
    attributes: [
      ['info', true],
      ['tools', 'info'],
    ],
    setup: ({ s }) => {
      s.items = [
        { ...s.items[0]!, meta: { camera: 'Sample 35mm', size: '800 x 500' } },
      ];
    },
    code: "s.items = [{ ...s.items[0]!, meta: { camera: 'Sample 35mm', size: '800 x 500' } }];",
  },
);
