import { nothing } from 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import { activeMarks, blockingMark } from './rte-commands.js';
import './rte-core.js';
import './rte-doc.js';
import './rte-serialize.js';
import { attrStr } from './rte-schema.js';
import './rte-state.js';
import { resolveKeymap, richTextDefaultHighlightPalette, richTextValueAttr, type RichTextPaletteEntry } from './rte-marks.js';
import type { ToolbarContext } from './features/toolbar.js';
import './rte-styles.js';
import './rte-view.js';
import '../../base/features.js';

import type { WarRichTextEditor } from './war-rich-text-editor.js';
import { type RichTextEditorHost } from './rte-editor-host.js';
import { getRichTextEditorInternals } from './rte-editor-internals.js';
import { MARK_COMMANDS } from './rte-editor-constants.js';
import { applyFontSize, applyMarkValue, getSizeConfig, getValueEntries, getValueState, handleToolbarAction } from './rte-editor-values.js';

/** The keymap in force: defaults, host overrides, and marks whose shortcut is turned off removed. */
export function getEffectiveKeymap(host: RichTextEditorHost): Record<string, string> {
  const map = resolveKeymap(host.keymap);
  for (const [mark, o] of Object.entries(host.markOptions ?? {}))
    if (o.shortcut === false) delete map[mark];
  return map;

}
import { getHeadingPressed } from './rte-toolbar-headings.js';

/** Executes syncEditorToolbar for WarRichTextEditor. */
export function syncEditorToolbar(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  if (!host.toolbar?.length || !internals.core) return;
  const sig = host.toolbar
    .map((n) =>
      richTextValueAttr[n]
        ? `${getValueState(host, n).current}|${getValueState(host, n).mixed}`
        : n === 'highlight'
          ? `${host.isMarkActive(n)}${getHighlightColor(host)}`
          : MARK_COMMANDS.has(n)
            ? `${host.isMarkActive(n)}${blockingMark(host.core.state, n) ?? ''}`
            : `${n}${getHeadingPressed(host.core.state, n) ?? ''}`,
    )
    .join(',');
  if (sig === internals.toolbarSig) return;
  internals.toolbarSig = sig;
  host.requestUpdate();

}

/** Executes createToolbarContext for WarRichTextEditor. */
export function createToolbarContext(host: RichTextEditorHost): ToolbarContext {
  const internals = getRichTextEditorInternals(host);
  return {
    host: host as unknown as WarRichTextEditor,
    focus: () => internals.surface?.focus(),
    highlightConfig: () => getHighlightConfig(host),
    highlightColor: () => getHighlightColor(host),
    lastHighlight: () => internals.lastHighlight,
    setHighlight: (color) => setHighlightColor(host, color),
    sizeConfig: () => getSizeConfig(host),
    valueState: (mark) => getValueState(host, mark),
    valueEntries: (mark) => getValueEntries(host, mark),
    valueMessage: () => internals.valueMessage,
    applySize: (raw, user) => applyFontSize(host, raw, user),
    applyValue: (mark, raw) => applyMarkValue(host, mark, raw),
    onToolbar: (name) => handleToolbarAction(host, name),
  };

}

/** Executes getHighlightColor for WarRichTextEditor. */
export function getHighlightColor(host: RichTextEditorHost): string {
  const m = activeMarks(host.core.state).find((x) => x.type === 'highlight');
  return attrStr(m?.attrs?.['color']);

}

/** Executes getHighlightConfig for WarRichTextEditor. */
export function getHighlightConfig(host: RichTextEditorHost): { palette: readonly RichTextPaletteEntry[]; multicolor: boolean; } {
  const o = host.markOptions?.['highlight'];
  return {
    palette: o?.palette?.length ? o.palette : richTextDefaultHighlightPalette,
    multicolor: o?.multicolor !== false,
  };

}

/** Applies a highlight color, or removes the highlight when `color` is null. */
export function setHighlightColor(host: RichTextEditorHost, color: string | null): void {
  const internals = getRichTextEditorInternals(host);
  const { multicolor } = getHighlightConfig(host);
  if (color === null) host.core.runAsUser('unsetMark', 'highlight');
  else if (multicolor) {
    internals.lastHighlight = color;
    host.core.runAsUser('setMark', 'highlight', { color });
  } else host.core.runAsUser('setMark', 'highlight');
  internals.surface?.focus();

}

/** Executes renderEditorToolbar for WarRichTextEditor. */
export function renderEditorToolbar(host: RichTextEditorHost): unknown {
  return host.toolbar?.length
    ? host.renderFeature('toolbar', createToolbarContext(host))
    : nothing;

}
