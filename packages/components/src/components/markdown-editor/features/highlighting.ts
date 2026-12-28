/** Source highlighting: the coloured layer behind the textarea, while `sourceHighlighting` is set. */
import { mdTokenStyles } from '../md-styles-tokens.js';
import { html, nothing } from 'lit';
import { mdHighlight } from '../md-highlight.js';
import type { MarkdownEditorHost } from '../markdown-editor-host.js';

export const styles = mdTokenStyles;

/** Renders the syntax highlight layer behind the source textarea. */
export function render(editor: MarkdownEditorHost) {
  return editor.sourceHighlighting
                    ? html`<pre
class="hl"
aria-hidden="true"
part="highlight"
dir=${editor.dir || nothing}
.innerHTML=${mdHighlight(editor.text) + '\n'}
></pre>`
                    : nothing;
}
