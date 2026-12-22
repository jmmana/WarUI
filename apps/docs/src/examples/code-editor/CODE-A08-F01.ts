import type { Example } from '../../lib/examples.js';
import {
  codeEditorSources,
  renderCodeEditor,
} from '../../lib/code-editor-example.js';

const example: Example = {
  featureId: 'CODE-A08-F01',
  title: "Diagnostics from the application",
  description:
    "The application gives markers with severity, message and range; the editor underlines and lists them.",
  expectedBehavior:
    "F8 and Shift+F8 move between the problems; choosing one in the list selects its range.",
  element: 'war-code-editor',
  status: 'stable',
  controls: [],
  sources: codeEditorSources('', 'editor.diagnostics = diagnostics;'),
  async render(target, values) {
    void values;
    await renderCodeEditor(target, {
      diagnostics: [
        {
          line: 2,
          column: 8,
          endColumn: 14,
          severity: 'error',
          message: 'Unknown column c.name',
        },
        {
          line: 5,
          column: 7,
          endColumn: 19,
          severity: 'warning',
          message: 'No index on created_at',
        },
      ],
    });
  },
};

export default example;
