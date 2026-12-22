import type { Example } from '../../lib/examples.js';
import {
  imageEditorSources,
  renderImageEditor,
} from '../../lib/image-editor-example.js';

const example: Example = {
  featureId: 'IMAG-A03-F04',
  title: 'Crop with ratio presets',
  description:
    'A crop rectangle with eight handles, ratios free or locked, numeric fields and arrow keys.',
  expectedBehavior:
    'Arrows move the box, Alt with arrows resizes it, and arrows on a handle drag that side. Nothing is lost: undo brings it back.',
  element: 'war-image-editor',
  status: 'stable',
  controls: [
    {
      name: 'aspect',
      label: 'Ratio',
      type: 'text',
      default: '1:1',
    },
  ],
  sources: imageEditorSources(' tool="crop" aspect="1:1"'),
  async render(target, values) {
    await renderImageEditor(target, {
      tool: 'crop',
      aspect: String(values.aspect),
    });
  },
};

export default example;
