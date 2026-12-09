import { warImageViewerExample } from '../../lib/image-viewer-example.js';
import { picture } from '../../lib/sample-pictures.js';
import { sampleJpeg, gigapixelSource } from '../../lib/image-viewer-samples.js';

export default warImageViewerExample(
  'IMAG2-A06-F04',
  'Crop and basic editing',
  'Pick a ratio and a straighten angle, then save: a new cropped image appears and the original is untouched.',
  {
    setup: async ({ s, doc, log }) => {
      s.editor = true;
      s.items = [
        {
          src: await sampleJpeg(doc, 'edit me', '#2a9d8f'),
          alt: 'Photo to edit',
        },
      ];
      s.addEventListener('war-edit', (e) => {
        const d = (e as CustomEvent<{ width: number; height: number }>).detail;
        log(
          `new image ${d.width}x${d.height}; original unchanged: ${s.items[0]!.alt}`,
        );
      });
    },
    code: "const result = await s.editImage({ ratio: '1', angle: 3 }); // { blob, url, width, height }",
  },
);
