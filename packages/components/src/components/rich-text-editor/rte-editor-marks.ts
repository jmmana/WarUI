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
import { dispatch } from './rte-editor-commands.js';
import { fireEditorEvent } from './rte-editor-events.js';
import { getSizeConfig, normalizeMarkValue } from './rte-editor-values.js';

/** Executes handleEditorToggleMark for WarRichTextEditor. */
export function handleEditorToggleMark(host: RichTextEditorHost, name: string, attrs?: Record<string, unknown>): boolean {
  return host.core.run('toggleMark', name, attrs);

}

/** Checks and normalizes the value attribute of a value mark; null when it is not acceptable. */
export function validateMarkAttrs(host: RichTextEditorHost, name: string, attrs: Record<string, unknown> | undefined,): Record<string, unknown> | undefined | null {
  const key = richTextValueAttr[name];
  if (!key) return attrs;
  if (name === 'fontSize') {
    const c = getSizeConfig(host);
    const n = parseSize(attrStr(attrs?.[key]), c.unit);
    if (n === null) {
      fireEditorEvent(host, 
        'markrejected',
        { mark: name, value: attrs?.[key], reason: 'invalid' },
        'onMarkRejected',
      );
      return null;
    }
    const size = Math.min(c.max, Math.max(c.min, n));
    return { ...attrs, [key]: `${size}${c.unit}` };
  }
  const raw = attrs?.[key];
  const value =
    typeof raw === 'string' ? normalizeMarkValue(host, name, raw) : null;
  if (value === null) {
    fireEditorEvent(host, 
      'markrejected',
      { mark: name, value: raw, reason: 'invalid' },
      'onMarkRejected',
    );
    return null;
  }
  return { ...attrs, [key]: value };

}

/** Adds a mark with attributes to the selection or to an explicit range. */
export function setMark(host: RichTextEditorHost, name: string, attrs?: Record<string, unknown>, range?: WarRichTextEditorRange,): boolean {
  const checked = validateMarkAttrs(host, name, attrs);
  if (checked === null) return false;
  return host.core.run('setMark', name, checked, range);

}

/** Removes a mark from the selection or from an explicit range. */
export function unsetMark(host: RichTextEditorHost, name: string, range?: WarRichTextEditorRange): boolean {
  return host.core.run('unsetMark', name, range);

}

/** The state of every mark of the schema: active, inactive or mixed, with attributes when enabled. */
export function getMarkState(host: RichTextEditorHost): WarRichTextEditorMarkStates {
  const state = host.core.state;
  const out: WarRichTextEditorMarkStates = {};
  for (const name of Object.keys(state.schema.marks)) {
    const s = isMarkActive(state, name);
    const entry: WarRichTextEditorMarkStates[string] = {
      state: s === 'all' ? 'active' : s === 'some' ? 'mixed' : 'inactive',
    };
    if (host.markStateAttributes && s === 'all') {
      const m = activeMarks(state).find((x) => x.type === name);
      if (m?.attrs) entry.attrs = m.attrs;
    }
    out[name] = entry;
  }
  return out;

}

/** Reports the mark state when it differs from the last report. */
export function checkMarkStateChange(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  const report = (): void => {
    internals.markStateTimer = undefined;
    if (!internals.core) return;
    const states = host.getMarkState();
    const sig = JSON.stringify(states);
    if (sig === internals.markStateSig) return;
    internals.markStateSig = sig;
    fireEditorEvent(host, 'markstatechange', { marks: states }, 'onMarkStateChange', [
      states,
    ]);
  };
  if (host.markStateDebounce > 0) {
    clearTimeout(internals.markStateTimer);
    internals.markStateTimer = setTimeout(report, host.markStateDebounce);
  } else report();

}

/** Executes handleEditorIsMarkActive for WarRichTextEditor. */
export function handleEditorIsMarkActive(host: RichTextEditorHost, name: string): WarRichTextEditorMarkState {
  return isMarkActive(host.core.state, name);

}

/** The marks pending for the next typed text, or null when the caret's own marks apply. */
export function getStoredMarks(host: RichTextEditorHost): WarRichTextEditorMark[] | null {
  return host.core.state.storedMarks;

}

/** Sets the marks for the next typed text; null clears them. */
export function setStoredMarks(host: RichTextEditorHost, marks: WarRichTextEditorMark[] | null): boolean {
  return host.core.dispatch(host.core.state.tr.setStoredMarks(marks), 'api');

}

/** Executes getStoredMarksProp for WarRichTextEditor. */
export function getStoredMarksProp(host: RichTextEditorHost): WarRichTextEditorMark[] | null {
  return host.core.state.storedMarks;

}

/** Executes getActiveMarkList for WarRichTextEditor. */
export function getActiveMarkList(host: RichTextEditorHost): WarRichTextEditorMark[] {
  return activeMarks(host.core.state);

}
