/** The view layouts `edit` and `tabbed`, and the opt-in adaptation to a narrow editor. */
import type { MarkdownEditorHost } from './markdown-editor-host.js';
import type {
  WarMarkdownEditorLayout,
  WarMarkdownEditorMode,
  WarMarkdownEditorViewMode,
} from './markdown-editor-types.js';

/** The pane arrangement behind a view mode: `edit` is source, `tabbed` is split with tabs. */
export function getCoreMode(
  mode: WarMarkdownEditorViewMode,
): WarMarkdownEditorMode {
  if (mode === 'edit') return 'source';
  return mode === 'tabbed' ? 'split' : mode;
}

/** Whether the page asked for the compact Write / Preview tabs. */
export function isTabbedMode(editor: MarkdownEditorHost): boolean {
  return (editor.mode ?? editor.viewModeInternal) === 'tabbed';
}

/** The layout asked for by `tabbed`, `responsiveMode` or `mobileBreakpoint`; undefined keeps the usual rules. */
export function getViewLayout(
  editor: MarkdownEditorHost,
  width: number,
): WarMarkdownEditorLayout | undefined {
  if (isTabbedMode(editor)) return 'tabs';
  const { responsiveMode, mobileBreakpoint, splitOrientation } = editor;
  if (!responsiveMode && mobileBreakpoint === undefined) return undefined;
  if (splitOrientation === 'vertical' || splitOrientation === 'horizontal')
    return undefined;
  // A hidden editor has no width: keep what it had until it is shown.
  if (width <= 0) return editor.layout;
  if (width >= (mobileBreakpoint ?? 640) || responsiveMode === 'none')
    return 'side';
  return responsiveMode === 'stack' ? 'stacked' : 'tabs';
}
