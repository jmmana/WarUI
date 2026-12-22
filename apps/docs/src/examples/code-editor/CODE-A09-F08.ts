import type { Example } from '../../lib/examples.js';
import {
  codeEditorSources,
  renderCodeEditor,
} from '../../lib/code-editor-example.js';

const example: Example = {
  featureId: 'CODE-A09-F08',
  title: "Find, replace and go to line",
  description:
    "Ctrl or Command with F finds, with H replaces and with G goes to a line.",
  expectedBehavior:
    "Replace all is a single undo step.",
  element: 'war-code-editor',
  status: 'stable',
  controls: [],
  sources: codeEditorSources(),
  async render(target, values) {
    void values;
    const editor = await renderCodeEditor(target, {});
    await editor.openFind(true);
  },
};

export default example;
