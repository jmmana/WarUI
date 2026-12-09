import { warImageViewerExample } from '../../lib/image-viewer-example.js';

export default warImageViewerExample(
  'IMAG2-A06-F06',
  'Face, object and text regions from data',
  'Regions from your data, such as faces or text, are outlined and named.',
  {
    setup: ({ s }) => {
      s.items = [
        {
          ...s.items[0]!,
          regions: [
            {
              x: 0.7,
              y: 0.12,
              width: 0.16,
              height: 0.22,
              text: 'Object: sun (from your data)',
            },
            {
              x: 0.02,
              y: 0.02,
              width: 0.25,
              height: 0.12,
              text: 'Text: Harbour (from your data)',
            },
          ],
        },
      ];
    },
    code: "s.items = [{ ...s.items[0]!, regions: [{ x: 0.7, y: 0.12, width: 0.16, height: 0.22, text: 'Object: sun (from your data)' }, { x: 0.02, y: 0.02, width: 0.25, height: 0.12, text: 'Text: Harbour (from your data)' }] }];",
  },
);
