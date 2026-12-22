import type { Example } from '../../lib/examples.js';
import {
  imageEditorSources,
  renderImageEditor,
} from '../../lib/image-editor-example.js';

const example: Example = {
  featureId: 'IMAG-A16-F12',
  title: 'Export within a file size',
  description:
    'PNG, JPEG or WebP with quality, maximum width and height, and a largest file size. The component never uploads; the application gets the Blob.',
  expectedBehavior:
    'Export image reports the size of the file; metadata such as GPS position is not kept.',
  element: 'war-image-editor',
  status: 'stable',
  controls: [],
  sources: imageEditorSources(
    ' tool="export"',
    "const blob = await editor.export({ type: 'image/jpeg', maxBytes: 200_000 });",
  ),
  async render(target, values) {
    void values;
    await renderImageEditor(target, { tool: 'export' }, (editor, say) => {
      editor.addEventListener('war-export', (event) => {
        const { blob, width, height } = (
          event as CustomEvent<{ blob: Blob; width: number; height: number }>
        ).detail;
        say(`${blob.type}, ${width}x${height}, ${blob.size} bytes`);
      });
    });
  },
};

export default example;
