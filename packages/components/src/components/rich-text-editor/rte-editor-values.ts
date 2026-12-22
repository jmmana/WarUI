import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './rte-commands.js';
import './rte-core.js';
import './rte-doc.js';
import './rte-serialize.js';
import './rte-schema.js';
import './rte-state.js';
import { normalizeColor, parseSize, richTextDefaultSizes, type RichTextSizeConfig, richTextDefaultFonts, richTextDefaultTextPalette } from './rte-marks.js';
import './rte-styles.js';
import './rte-view.js';
import type { WarRichTextEditorRange } from './rte-public.js';
import '../../base/features.js';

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

// Former names, kept for deep imports.
export {
  applyFontSize,
  applyMarkValue,
  getValueState,
  handleToolbarAction,
} from './rte-toolbar-context.js';
