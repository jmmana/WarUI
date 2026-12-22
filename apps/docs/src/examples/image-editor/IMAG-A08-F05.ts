import type { Example } from '../../lib/examples.js';
import {
  imageEditorSources,
  renderImageEditor,
} from '../../lib/image-editor-example.js';

const example: Example = {
  featureId: 'IMAG-A08-F05',
  title: 'Annotations as editable objects',
  description:
    'Text, arrows, lines, shapes, freehand and highlights that can be selected, moved, reshaped and deleted.',
  expectedBehavior:
    'Draw with a pointer, or press the Add button and use the arrow keys.',
  element: 'war-image-editor',
  status: 'stable',
  controls: [],
  sources: imageEditorSources(' tool="annotate"'),
  async render(target, values) {
    void values;
    await renderImageEditor(target, { tool: 'annotate' });
  },
};

export default example;
