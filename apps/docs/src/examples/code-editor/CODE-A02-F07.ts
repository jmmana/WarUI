import type { Example } from '../../lib/examples.js';
import {
  codeEditorSources,
  renderCodeEditor,
} from '../../lib/code-editor-example.js';

const example: Example = {
  featureId: 'CODE-A02-F07',
  title: "Soft wrap, line numbers and current line",
  description:
    "Long lines scroll or wrap; numbers follow the wrapped lines and the current line is highlighted.",
  expectedBehavior:
    "With wrap on there is no horizontal scroll and each number stays beside the first row of its line.",
  element: 'war-code-editor',
  status: 'stable',
  controls: [{ name: 'wrap', label: 'Wrap', type: 'boolean', default: false }],
  sources: codeEditorSources(' highlight-active-line'),
  async render(target, values) {
    await renderCodeEditor(target, {
      wrap: Boolean(values.wrap),
      highlightActiveLine: true,
      value: `select ${'a_very_long_column_name, '.repeat(12)}1\nfrom t;`,
    });
  },
};

export default example;
