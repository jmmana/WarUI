import type { Example } from '../../lib/examples.js';
import {
  codeEditorSources,
  renderCodeEditor,
} from '../../lib/code-editor-example.js';

const example: Example = {
  featureId: 'CODE-A17-F02',
  title: "Editing commands and the way out with the keyboard",
  description:
    "Tab indents, brackets and quotes pair, Ctrl or Command with / comments, Alt with the arrows moves lines.",
  expectedBehavior:
    "Escape and then Tab, or Ctrl+M, leaves the editor; Tab indents otherwise.",
  element: 'war-code-editor',
  status: 'stable',
  controls: [],
  sources: codeEditorSources(),
  async render(target, values) {
    void values;
    await renderCodeEditor(target, {});
  },
};

export default example;
