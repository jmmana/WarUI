/**
 * State and actions behind the toolbar buttons. Only the toolbar feature uses
 * them, so they download with it and not with the editor.
 */
import { activeMarks, blockingMark, markValues } from './rte-commands.js';
import {
  parseSize,
  richTextDefaultHighlightPalette,
  richTextValueAttr,
  type RichTextPaletteEntry,
} from './rte-marks.js';
import { attrStr } from './rte-schema.js';
import { MARK_COMMANDS } from './rte-editor-constants.js';
import { getHeadingPressed } from './rte-toolbar-headings.js';
import { getToolbarLabel, getToolbarText } from './rte-toolbar-labels.js';
import { fireEditorEvent } from './rte-editor-events.js';
import type { RichTextEditorHost } from './rte-editor-host.js';
import { getRichTextEditorInternals } from './rte-editor-internals.js';
import { getSizeConfig, getValueEntries, normalizeMarkValue, runEditorCommand } from './rte-editor-values.js';
import type { ToolbarContext } from './features/toolbar.js';
import type { WarRichTextEditor } from './war-rich-text-editor.js';

/** The editor as the element that owns the toolbar texts. */
function getEditor(host: RichTextEditorHost): WarRichTextEditor {
  return host as unknown as WarRichTextEditor;
}

/** The message for a value that a mark refuses. */
function getValueError(host: RichTextEditorHost, mark: string): string {
  const label = getToolbarLabel(getEditor(host), mark).toLowerCase();
  return getToolbarText(getEditor(host), 'rteInvalid', { label });
}

/** Renders the toolbar again only when what it shows has changed. */
export function syncToolbarState(host: RichTextEditorHost): void {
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

/** Applies a typed or preset size, clamped to the configured range. */
export function applyFontSize(host: RichTextEditorHost, raw: string, user = true): boolean {
  const internals = getRichTextEditorInternals(host);
  internals.valueMessage = '';
  const c = getSizeConfig(host);
  const text = raw.trim();
  if (text === '') {
    const ok = host.core.runAsUser('unsetMark', 'fontSize');
    host.requestUpdate();
    return ok;
  }
  const n = /^\d+(\.\d{1,2})?$/.test(text)
    ? Number(text)
    : parseSize(text, c.unit);
  if (n === null || !Number.isFinite(n) || n <= 0) {
    internals.valueMessage = getValueError(host, 'fontSize');
    fireEditorEvent(host, 
      'markrejected',
      { mark: 'fontSize', value: raw, reason: 'invalid' },
      'onMarkRejected',
    );
    host.requestUpdate();
    return false;
  }
  const size = Math.min(c.max, Math.max(c.min, n));
  if (size !== n) {
    internals.valueMessage = getToolbarText(getEditor(host), 'rteSizeLimited', {
      size: `${size}${c.unit}`,
      min: String(c.min),
      max: String(c.max),
    });
    fireEditorEvent(host, 
      'markadjusted',
      { mark: 'fontSize', requested: n, applied: size },
      'onMarkAdjusted',
    );
  }
  const attrs = { size: `${size}${c.unit}` };
  const ok = user
    ? host.core.runAsUser('setMark', 'fontSize', attrs)
    : host.core.run('setMark', 'fontSize', attrs);
  host.requestUpdate();
  return ok;
}

/** Executes getValueState for WarRichTextEditor. */
export function getValueState(host: RichTextEditorHost, mark: string): { current: string; mixed: boolean; has: boolean; } {
  const { values, uncovered } = markValues(
    host.core.state,
    mark,
    richTextValueAttr[mark]!,
  );
  return {
    current: values.length === 1 ? values[0]! : '',
    mixed: values.length > 1 || (values.length === 1 && uncovered),
    has: values.length > 0,
  };
}

/** Applies a value mark (a color, a font family or a size) after validating the value. */
export function applyMarkValue(host: RichTextEditorHost, mark: string, raw: string | null): boolean {
  const internals = getRichTextEditorInternals(host);
  internals.valueMessage = '';
  if (raw === null || raw === '') {
    const ok = host.core.runAsUser('unsetMark', mark);
    host.requestUpdate();
    return ok;
  }
  const value = normalizeMarkValue(host, mark, raw);
  if (value === null) {
    internals.valueMessage = getValueError(host, mark);
    fireEditorEvent(host, 
      'markrejected',
      { mark, value: raw, reason: 'invalid' },
      'onMarkRejected',
    );
    host.requestUpdate();
    return false;
  }
  const ok = host.core.runAsUser('setMark', mark, {
    [richTextValueAttr[mark]!]: value,
  });
  host.requestUpdate();
  return ok;
}

/** Executes handleToolbarAction for WarRichTextEditor. */
export function handleToolbarAction(host: RichTextEditorHost, name: string): void {
  const internals = getRichTextEditorInternals(host);
  runEditorCommand(host, name);
  internals.surface?.focus();
}
