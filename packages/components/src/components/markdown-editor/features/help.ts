/** Help: the keyboard shortcut list shown while `helpOpen` is set. */
import { html } from 'lit';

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
  _host: unknown,
  bindings: Record<string, string>,
  label: (binding: string) => string,
  title: string,
) {
  return html`<dl class="help" part="help" role="region" aria-label=${title}>
${Object.entries(bindings).map(
      ([action, binding]) =>
        html`<dt>${names[action] ?? action}</dt>
<dd><kbd>${label(binding)}</kbd></dd>`,
    )}
</dl>`;
}
