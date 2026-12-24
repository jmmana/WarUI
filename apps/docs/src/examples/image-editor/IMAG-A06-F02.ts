import type { Example } from '../../lib/examples.js';
import {
  imageEditorSources,
  renderImageEditor,
} from '../../lib/image-editor-example.js';

const example: Example = {
  featureId: 'IMAG-A06-F02',
  title: 'Light and colour adjustments',
  description:
    'Brightness, contrast, saturation, greyscale, blur and sharpen with presets, each with its own reset.',
  expectedBehavior:
    'The preview follows the sliders; the original pixels are never changed.',
  element: 'war-image-editor',
  status: 'stable',
  controls: [],
  sources: imageEditorSources(' tool="adjust"'),
  async render(target, values) {
    void values;
    await renderImageEditor(target, { tool: 'adjust' });
  },
};

export default example;
