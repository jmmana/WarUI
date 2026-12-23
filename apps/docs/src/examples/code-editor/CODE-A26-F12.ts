import type { Example } from '../../lib/examples.js';
import {
  codeEditorSources,
  renderCodeEditor,
} from '../../lib/code-editor-example.js';

const example: Example = {
  featureId: 'CODE-A26-F12',
  title: "Form value and validation",
  description:
    "The editor takes part in forms: name, value, required, disabled and reset.",
  expectedBehavior:
    "Submitting an empty required editor shows the browser message; a full one reports its value.",
  element: 'war-code-editor',
  status: 'stable',
  controls: [{ name: 'disabled', label: 'Disabled', type: 'boolean', default: false }],
  sources: codeEditorSources(' name="query" required'),
  async render(target, values) {
    const editor = await renderCodeEditor(target, {
      name: 'query',
      required: true,
      disabled: Boolean(values.disabled),
    });
    const document = target.ownerDocument;
    const form = document.createElement('form');
    const button = document.createElement('button');
    button.textContent = 'Send';
    const result = document.createElement('output');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      result.textContent = String(new FormData(form).get('query'));
    });
    editor.replaceWith(form);
    form.append(editor, button, result);
  },
};

export default example;
