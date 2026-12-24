import type { Example } from '../../lib/examples.js';
import {
  imageEditorSources,
  renderImageEditor,
} from '../../lib/image-editor-example.js';

const example: Example = {
  featureId: 'IMAG-A04-F01',
  title: 'Rotate, straighten and flip',
  description:
    'Quarter turns, a fine angle that scales the image so that no empty corner shows, and both flips.',
  expectedBehavior:
    'Annotations and the crop stay over the same part of the picture through every turn.',
  element: 'war-image-editor',
  status: 'stable',
  controls: [],
  sources: imageEditorSources(' tool="crop"'),
  async render(target, values) {
    void values;
    await renderImageEditor(target, {
      tool: 'crop',
      editState: {
        version: 1,
        crop: null,
        rotate: 0,
        straighten: 8,
        flip: false,
        resize: null,
        adjust: {
          brightness: 0,
          contrast: 0,
          saturation: 0,
          grayscale: 0,
          blur: 0,
          sharpen: 0,
        },
        annotations: [],
      },
    });
  },
};

export default example;
