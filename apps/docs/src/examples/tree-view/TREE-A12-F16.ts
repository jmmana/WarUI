import { html } from 'lit';
import { createEditExample } from '../../lib/tree-view-edit-example.js';

export default createEditExample({
  featureId: 'TREE-A12-F16',
  title: 'Own editor',
  description: 'A list of names in place of the text box.',
  expectedBehavior:
    'F2 opens the list; Enter keeps the choice, Escape drops it.',
  script: 'tree.editorTemplate = (editor) => html`...`;',
  properties: () => ({
    editorTemplate: (editor) =>
      html`<select
        aria-label="New name"
        @change=${(event: Event) =>
          editor.setValue((event.target as HTMLSelectElement).value)}
      >
        ${[editor.node.label, 'index.ts', 'README.md'].map(
          (name) => html`<option>${name}</option>`,
        )}
      </select>`,
  }),
});
