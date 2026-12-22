import { html, type TemplateResult } from 'lit';
import { loadFeature } from '../../base/features.js';
import { hasToolbarSlotContent, renderToolbarSlot } from './text-area-toolbar-slot.js';
import type * as Toolbar from './features/toolbar.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Render toolbar for the text area: a hidden slot until the toolbar is used. @exception default-path */
export function renderToolbar(host: WarTextAreaHost, position: 'header' | 'footer'): TemplateResult<1> {
  const view = host.feature<typeof Toolbar>('toolbar');
  if (view) return view.renderToolbar(host, position);
  if (hasToolbarSlotContent(host, position)) void loadFeature(host, 'toolbar');
  return html`<div hidden>${renderToolbarSlot(host, position)}</div>`;
}
