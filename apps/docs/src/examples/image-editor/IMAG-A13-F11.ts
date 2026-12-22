import type { Example } from '../../lib/examples.js';
import {
  imageEditorSources,
  renderImageEditor,
} from '../../lib/image-editor-example.js';

const example: Example = {
  featureId: 'IMAG-A13-F11',
  title: 'Redaction that removes pixels',
  description:
    'Solid boxes and strong pixelation. The exported file does not contain what was under them.',
  expectedBehavior:
    'Choose Redact and drag over the card number, then export: those pixels are gone.',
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
