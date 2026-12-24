import type { Example } from '../../lib/examples.js';
import {
  codeEditorSources,
  renderCodeEditor,
} from '../../lib/code-editor-example.js';

const example: Example = {
  featureId: 'CODE-A06-F01',
  title: "Syntax colours by language",
  description:
    "SQL, JSON, JavaScript, TypeScript, Python and plain text; each tokenizer loads when used.",
  expectedBehavior:
    "Changing the language recolours the text without losing it.",
  element: 'war-code-editor',
  status: 'stable',
  controls: [
    {
      name: 'language',
      label: 'Language',
      type: 'select',
      default: 'sql',
      options: ['sql', 'json', 'javascript', 'typescript', 'python', 'text'].map(
        (value) => ({ value, label: value }),
      ),
    },
  ],
  sources: codeEditorSources(),
  async render(target, values) {
    await renderCodeEditor(target, { language: String(values.language) });
  },
};

export default example;
