import type { Example } from '../../lib/examples.js';
import {
  imageEditorSources,
  renderImageEditor,
} from '../../lib/image-editor-example.js';

const example: Example = {
  featureId: 'IMAG-A15-F12',
  title: 'Save and restore the edits',
  description:
    'Every edit is plain JSON that can be stored and given back, with undo and redo.',
  expectedBehavior:
    'Each change writes the saved state under the editor; setState() restores it.',
  element: 'war-image-editor',
  status: 'stable',
  controls: [],
  sources: imageEditorSources(
    ' tool="adjust"',
    "editor.addEventListener('war-change', (e) => save(JSON.stringify(e.detail.state)));",
  ),
  async render(target, values) {
    void values;
    await renderImageEditor(target, { tool: 'adjust' }, (editor, say) => {
      editor.addEventListener('war-change', (event) => {
        const { state } = (event as CustomEvent<{ state: object }>).detail;
        say(JSON.stringify(state));
      });
    });
  },
};

export default example;
