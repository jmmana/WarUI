import type { Example } from '../../lib/examples.js';
import {
  codeEditorSources,
  renderCodeEditor,
} from '../../lib/code-editor-example.js';

const example: Example = {
  featureId: 'CODE-A07-F06',
  title: "Autocomplete tables and columns",
  description:
    "A provider answers with tables after a space and with columns after a dot; a newer request aborts the previous one.",
  expectedBehavior:
    "Typing shows suggestions; arrows choose, Enter or Tab accepts, Escape closes. Ctrl+Space asks again.",
  element: 'war-code-editor',
  status: 'stable',
  controls: [],
  sources: codeEditorSources('', 'editor.completions = suggestFromSchema;'),
  async render(target, values) {
    void values;
    const tables: Record<string, string[]> = {
      customers: ['id', 'name', 'country'],
      orders: ['id', 'customer_id', 'total', 'created_at'],
    };
    await renderCodeEditor(target, {
      value: 'select  from customers c',
      completions: ({ before, word }) => {
        const table = /(\w+)\.\w*$/.exec(before)?.[1] ?? '';
        const names = table
          ? (tables[table] ?? Object.values(tables).flat())
          : Object.keys(tables);
        return Promise.resolve(
          [...new Set(names)]
            .filter((name) => name.startsWith(word.toLowerCase()))
            .map((label) => ({ label, kind: table ? 'column' : 'table' })),
        );
      },
    });
  },
};

export default example;
