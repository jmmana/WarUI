import type { Example } from '../../lib/examples.js';
import {
  imageEditorSources,
  renderImageEditor,
} from '../../lib/image-editor-example.js';

const example: Example = {
  featureId: 'IMAG-A01-F01',
  title: 'Image from src',
  description:
    'Opens a File, a Blob or an address, turned upright as its EXIF data says. Errors such as a missing cross-origin permission are explained.',
  expectedBehavior:
    'The picture fits the stage. Zoom with the buttons, plus and minus, Ctrl with the wheel or two fingers; drag to pan.',
  element: 'war-image-editor',
  status: 'stable',
  controls: [],
  sources: imageEditorSources(''),
  async render(target, values) {
    void values;
    await renderImageEditor(target, {});
  },
};

export default example;
