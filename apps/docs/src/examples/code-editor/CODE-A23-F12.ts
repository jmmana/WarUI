import type { Example } from '../../lib/examples.js';
import {
  codeEditorSources,
  renderCodeEditor,
} from '../../lib/code-editor-example.js';

const example: Example = {
  featureId: 'CODE-A23-F12',
  title: "Run and format",
  description:
    "Ctrl or Command with Enter fires war-run; format() pretty-prints SQL or JSON. The editor never runs the text.",
  expectedBehavior:
    "The line below shows what would run: the selection, or the whole text.",
  element: 'war-code-editor',
  status: 'stable',
  controls: [],
  sources: codeEditorSources(),
  async render(target, values) {
    void values;
    const editor = await renderCodeEditor(target, {
      value: 'select id,name from customers where country=\'CO\' order by name',
      formatOptions: { keywordCase: 'upper' },
    });
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.slot = 'toolbar';
    button.textContent = 'Format';
    button.addEventListener('click', () => void editor.format());
    editor.append(button);
  },
};

export default example;
