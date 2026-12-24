/** What stands where the toolbar goes: the toolbar, its space, or Retry. */
import { html, nothing } from 'lit';
import { loadFeature } from '../../base/features.js';
import { getMessage } from './markdown-editor-messages.js';
import { getMarkdownEditorInternals } from './markdown-editor-internals.js';
import type { MarkdownEditorHost } from './markdown-editor-host.js';

/**
 * Renders the place of the toolbar. The first picture, also the server's, only
 * keeps its height, so nothing moves when the toolbar arrives.
 */
export function renderToolbarSlot(editor: MarkdownEditorHost): unknown {
  const host = editor as unknown as Parameters<typeof loadFeature>[0] & {
    toolbar?: boolean | { visible?: boolean };
    hasUpdated: boolean;
  };
  const { toolbar } = host;
  if (!toolbar || (toolbar !== true && toolbar.visible === false))
    return nothing;
  const internals = getMarkdownEditorInternals(editor);
  const space = html`<div style="block-size:2.75rem" aria-hidden="true"></div>`;
  // Not `internals.ready`: that stays false after the editor moves in the page.
  if (!host.hasUpdated) return space;
  const loaded = editor.renderFeature('toolbar');
  // null means the toolbar has no items: there is no space to keep.
  if (loaded !== nothing && loaded !== undefined) return loaded;
  if (internals.toolbarLoad === 'failed')
    return html`<button
      type="button"
      data-retry
      style="block-size:2.75rem;border:0;background:none;color:inherit"
      @click=${() => {
        internals.toolbarLoad = undefined;
        host.requestUpdate();
      }}
    >
      ${getMessage(editor, 'toolbarRetry', 'The toolbar did not load. Retry')}
    </button>`;
  if (!internals.toolbarLoad) {
    internals.toolbarLoad = 'pending';
    void loadFeature(host, 'toolbar').then((module) => {
      if (!module) internals.toolbarLoad = 'failed';
      host.requestUpdate();
    });
  }
  return space;
}
