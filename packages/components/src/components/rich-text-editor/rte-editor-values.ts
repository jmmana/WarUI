import {
  html,
  nothing,
  type PropertyDeclarations,
  type PropertyValues,
} from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  activeMarks,
  blockingMark,
  insertFragment,
  isMarkActive,
  markValues,
} from './rte-commands.js';
import {
  RichTextCore,
  RichTextLoadError,
  parseContent,
  type RichTextCoreOptions,
} from './rte-core.js';
import {
  docEquals,
  docHash,
  normalizeDoc,
  resolveAttrs,
  textContent,
  tokensOf,
} from './rte-doc.js';
import {
  fromHTML,
  fromJSON,
  fromMarkdown,
  migrateDocument,
  parseHTML,
  toEnvelope,
  toHTML,
  toJSONString,
  toMarkdown,
} from './rte-serialize.js';
import {
  attrStr,
  createSchema,
  richTextFullSpec,
  richTextHeadlineSpec,
  richTextMinimalSpec,
  richTextSchema,
  type RichTextSchema,
} from './rte-schema.js';
import {
  nearestTextPos,
  selRange,
  textSel,
  type RichTextSelection,
} from './rte-state.js';
import {
  bindingMatches,
  detectPlatform,
  resolveKeymap,
  resolveTags,
  richTextToolbarLabels,
  normalizeColor,
  parseSize,
  richTextDefaultSizes,
  type RichTextSizeConfig,
  richTextDefaultFonts,
  richTextDefaultHighlightPalette,
  richTextDefaultTextPalette,
  richTextValueAttr,
  type RichTextPaletteEntry,
} from './rte-marks.js';
import type { ToolbarContext } from './features/toolbar.js';
import { richTextStyles } from './rte-styles.js';
import {
  domToPos,
  posToDom,
  renderInto,
  type RichTextViewMap,
} from './rte-view.js';
import type {
  WarRichTextEditorAppendTransaction,
  WarRichTextEditorAttrIssue,
  WarRichTextEditorAttrPolicy,
  WarRichTextEditorBookmark,
  WarRichTextEditorChange,
  WarRichTextEditorCommands,
  WarRichTextEditorEnvelope,
  WarRichTextEditorFilter,
  WarRichTextEditorLossyReport,
  WarRichTextEditorMarkOptions,
  WarRichTextEditorMarkStates,
  WarRichTextEditorMarkState,
  WarRichTextEditorPlatform,
  WarRichTextEditorMigration,
  WarRichTextEditorMigrationReport,
  WarRichTextEditorMark,
  WarRichTextEditorNode,
  WarRichTextEditorNormalizationReport,
  WarRichTextEditorNormalizer,
  WarRichTextEditorOrigin,
  WarRichTextEditorRange,
  WarRichTextEditorRejection,
  WarRichTextEditorSchema,
  WarRichTextEditorSchemaSpec,
  WarRichTextEditorSelection,
  WarRichTextEditorState,
  WarRichTextEditorTemplateResult,
  WarRichTextEditorTrackedPosition,
  WarRichTextEditorTransaction,
} from './rte-public.js';
import { defineFeatures } from '../../base/features.js';

import type { WarRichTextEditor } from './war-rich-text-editor.js';
import { type RichTextEditorHost } from './rte-editor-host.js';
import { getRichTextEditorInternals } from './rte-editor-internals.js';
import { MARK_COMMANDS } from './rte-editor-constants.js';
import { fireEditorEvent } from './rte-editor-events.js';

/** Executes getFontPolicy for WarRichTextEditor. */
export function getFontPolicy(host: RichTextEditorHost): { fontStacks: string[]; fontPolicy: 'strip' | 'map' } {
  return {
    fontStacks: getValueEntries(host, 'fontFamily').map((e) => e.value),
    fontPolicy: host.markOptions?.['fontFamily']?.pastePolicy ?? 'strip',
  };

}

/** Executes getSizeConfig for WarRichTextEditor. */
export function getSizeConfig(host: RichTextEditorHost): RichTextSizeConfig {
  const o = host.markOptions?.['fontSize'];
  const presets = o?.presets?.length ? o.presets : richTextDefaultSizes;
  return {
    unit: o?.unit ?? 'px',
    presets,
    min: o?.min ?? Math.min(8, ...presets),
    max: o?.max ?? Math.max(96, ...presets),
    base: o?.baseSize ?? 16,
  };

}

/** Moves every selected run to the next larger preset, each from its own size. */
export function increaseFontSize(host: RichTextEditorHost): boolean {
  return host.core.run('stepFontSize', 1, getSizeConfig(host));

}

/** Moves every selected run to the next smaller preset, each from its own size. */
export function decreaseFontSize(host: RichTextEditorHost): boolean {
  return host.core.run('stepFontSize', -1, getSizeConfig(host));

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
    internals.valueMessage = 'Invalid value for font size';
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
    internals.valueMessage = `Size limited to ${size}${c.unit} (allowed ${c.min} to ${c.max})`;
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

/** Executes getValueEntries for WarRichTextEditor. */
export function getValueEntries(host: RichTextEditorHost, mark: string): { label: string; value: string }[] {
  const o = host.markOptions?.[mark];
  if (mark === 'fontFamily')
    return (o?.options?.length ? o.options : richTextDefaultFonts).map(
      (f) => ({ label: f.label, value: f.stack }),
    );
  const palette = o?.palette?.length ? o.palette : richTextDefaultTextPalette;
  return palette.map((p) => ({ label: p.name, value: p.color }));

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

/** Normalizes the value of a value mark; null when it is not acceptable. */
export function normalizeMarkValue(host: RichTextEditorHost, mark: string, value: string): string | null {
  if (mark === 'textColor' || mark === 'backgroundColor')
    return normalizeColor(
      value,
      host.markOptions?.[mark]?.valueFormat ?? 'hex',
    );
  if (mark === 'fontFamily')
    return getValueEntries(host, mark).some((e) => e.value === value)
      ? value
      : null;
  return value;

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
    internals.valueMessage = `Invalid value for ${(richTextToolbarLabels[mark] ?? mark).toLowerCase()}`;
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

/** Runs a keymap or toolbar command as the user. */
export function runEditorCommand(host: RichTextEditorHost, name: string): void {
  if (MARK_COMMANDS.has(name)) host.core.runAsUser('toggleMark', name);
  else if (name === 'clearFormatting')
    host.core.runAsUser('clearFormatting', getPreservedMarks(host));
  else host.core.runAsUser(name);

}

/** Executes getPreservedMarks for WarRichTextEditor. */
export function getPreservedMarks(host: RichTextEditorHost): string[] {
  return [...(host.markOptions?.['clearFormatting']?.preserve ?? [])];

}

/** Removes all inline marks except the preserved ones, from the selection or a range. */
export function handleEditorClearFormatting(host: RichTextEditorHost, range?: WarRichTextEditorRange): boolean {
  return host.core.run('clearFormatting', getPreservedMarks(host), range);

}

/** Executes handleToolbarAction for WarRichTextEditor. */
export function handleToolbarAction(host: RichTextEditorHost, name: string): void {
  const internals = getRichTextEditorInternals(host);
  runEditorCommand(host, name);
  internals.surface?.focus();

}
