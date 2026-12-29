/** Help: the keyboard shortcut list shown while `helpOpen` is set. */
import { mdHelpStyles } from '../md-styles-help.js';
import { html } from 'lit';
import type { MarkdownEditorHost } from '../markdown-editor-host.js';
import {
  getKeyBindings,
  getShortcutLabel,
} from '../markdown-editor-keyboard.js';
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
  find: 'Find',
  replace: 'Replace',
  goToLine: 'Go to line',
  footnote: 'Footnote: reference or definition',
  footnoteAlternate: 'Footnote: reference or definition',
};

export const styles = mdHelpStyles;

/** Renders the help panel. */
export function render(host: MarkdownEditorHost) {
  const bindings = getKeyBindings(host);
  const title = getMessage(host, 'shortcuts', 'Keyboard shortcuts');
  return html`<dl class="help" part="help" role="region" aria-label=${title}>
    ${Object.entries(bindings).map(
      ([action, binding]) =>
        html`<dt>${getMessage(host, action, names[action] ?? action)}</dt>
          <dd><kbd>${getShortcutLabel(host, binding)}</kbd></dd>`,
    )}
  </dl>`;
}
