import { nothing } from 'lit';
import { resolveKeymap } from './rte-marks.js';
import type { RichTextEditorHost } from './rte-editor-host.js';
import type * as Toolbar from './features/toolbar.js';

/** The keymap in force: defaults, host overrides, and marks whose shortcut is turned off removed. */
export function getEffectiveKeymap(host: RichTextEditorHost): Record<string, string> {
  const map = resolveKeymap(host.keymap);
  for (const [mark, o] of Object.entries(host.markOptions ?? {}))
    if (o.shortcut === false) delete map[mark];
  return map;
}

/** Lets the loaded toolbar render again when the selection or the marks change what it shows. */
export function syncEditorToolbar(host: RichTextEditorHost): void {
  host.feature<typeof Toolbar>('toolbar')?.syncToolbarState(host);
}

/** Executes renderEditorToolbar for WarRichTextEditor. */
export function renderEditorToolbar(host: RichTextEditorHost): unknown {
  return host.toolbar?.length
    ? host.renderFeature('toolbar')
    : nothing;
}

// Former names, kept for deep imports.
export {
  createToolbarContext,
  getHighlightColor,
  getHighlightConfig,
  setHighlightColor,
} from './rte-toolbar-context.js';
