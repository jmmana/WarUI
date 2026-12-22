import { html, type TemplateResult } from 'lit';
import { loadFeature } from '../../base/features.js';
import { hasToolbarSlotContent, renderToolbarSlot } from './text-area-toolbar-slot.js';
import type * as Toolbar from './features/toolbar.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Render toolbar for the text area: only its slot until the toolbar loads. */
export function renderToolbar(host: WarTextAreaHost, position: 'header' | 'footer'): TemplateResult<1> {
  const view = host.feature<typeof Toolbar>('toolbar');
  if (view) return view.renderToolbar(host, position);
  // Slotted content is the user's: it shows even while the toolbar loads or if it never does.
  const hasContent = hasToolbarSlotContent(host, position);
  if (hasContent) void loadFeature(host, 'toolbar');
  return html`<div ?hidden=${!hasContent}>${renderToolbarSlot(host, position)}</div>`;
}
