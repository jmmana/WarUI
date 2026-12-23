/** Help: the keyboard shortcut list shown while `helpOpen` is set. */
import { html } from 'lit';
import type { MarkdownEditorHost } from '../markdown-editor-host.js';
import { getMessage } from '../markdown-editor-messages.js';

const names: Record<string, string> = {
  modeSource: 'Source mode',
  modeWysiwyg: 'Rich mode',
  modeSplit: 'Split mode',
  modePreview: 'Preview mode',
  focusSource: 'Focus source',
  focusPreview: 'Focus preview',
  undo: 'Undo',
  redo: 'Redo',
  help: 'Show shortcuts',
};

/** Renders the help panel. */
export function render(
  host: MarkdownEditorHost,
  bindings: Record<string, string>,
  label: (binding: string) => string,
  title: string,
) {
  return html`<dl class="help" part="help" role="region" aria-label=${title}>
${Object.entries(bindings).map(
      ([action, binding]) =>
        html`<dt>${getMessage(host, action, names[action] ?? action)}</dt>
<dd><kbd>${label(binding)}</kbd></dd>`,
    )}
</dl>`;
}
