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
import { type Meta } from './rte-editor-constants.js';
import { getValue, setValue } from './rte-editor-document.js';
import { addDocumentListeners, removeDocumentListeners, renderEditorView } from './rte-editor-dom-sync.js';
import { fireEditorEvent } from './rte-editor-events.js';
import { mountEditorCore } from './rte-editor-mount.js';

/** Executes handleEditorConnectedCallback for WarRichTextEditor. */
export function handleEditorConnectedCallback(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  if (!internals.core) mountEditorCore(host);

}

/** Executes handleEditorDisconnectedCallback for WarRichTextEditor. */
export function handleEditorDisconnectedCallback(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  removeDocumentListeners(host);
  internals.core?.flushChanges();
  internals.ready = false;

}

/** Executes handleEditorWillUpdate for WarRichTextEditor. */
const SYNCED_CORE_OPTIONS = [
  'maxLength', 'filterTransaction', 'appendTransaction', 'normalizers',
  'historyDepth', 'groupDelay', 'changeDebounce', 'atomBackspace',
  'deferDuringComposition', 'strictMode', 'attrPolicy', 'clearHistoryOnExternal', 'keepStoredMarks',
] as const;

/** Syncs editable, readOnly, and disabled flags to `core.options` and emits editable change. */
function syncEditableOptions(host: RichTextEditorHost, core: RichTextCore, changed: PropertyValues): void {
  if (
    changed.has('editable') ||
    changed.has('readOnly') ||
    changed.has('disabled') ||
    changed.has('allowApiChangesWhenReadOnly')
  ) {
    const was = core.editable;
    Object.assign(core.options, {
      editable: host.editable,
      readOnly: host.readOnly,
      disabled: host.disabled,
      allowApiChangesWhenReadOnly: host.allowApiChangesWhenReadOnly,
    });
    if (
      was !== core.editable ||
      changed.has('disabled') ||
      changed.has('readOnly')
    )
      core.emit('editable', {
        editable: core.editable,
        readOnly: host.readOnly,
        disabled: host.disabled,
      });
  }
}

/** Executes handleEditorWillUpdate. */
export function handleEditorWillUpdate(host: RichTextEditorHost, changed: PropertyValues): void {
  const internals = getRichTextEditorInternals(host);
  const core = internals.core;
  if (!core) return;
  const codeExcludes = host.markOptions?.code?.excludes !== false;
  if (
    (changed.has('schema') && internals.schemaKey !== host.schema) ||
    (changed.has('markOptions') &&
      codeExcludes !== internals.codeExcludes &&
      (!host.schema || host.schema === 'full'))
  ) {
    internals.codeExcludes = codeExcludes;
    const current = core.getValue();
    mountEditorCore(host, current);
    return;
  }
  syncEditableOptions(host, core, changed);
  for (const k of SYNCED_CORE_OPTIONS) if (changed.has(k)) (core.options as Meta)[k] = host[k];
  if (changed.has('coalesceChanges'))
    core.options.coalesce = host.coalesceChanges;
  if (changed.has('value') && host.value !== undefined && internals.ready) {
    const incoming = resolveLoadableValue(host, host.value);
    if (incoming)
      core.setValue(incoming, { origin: 'external', keepHistory: false });
  }

}

/** Executes resolveLoadableValue for WarRichTextEditor. */
export function resolveLoadableValue(host: RichTextEditorHost, v: unknown): unknown {
  try {
    const n = normalizeDoc(
      host.core.schema,
      parseContent(v, host.core.schema),
    ).doc;
    return docEquals(n, host.core.getValue()) ? null : n;
  } catch {
    return null;
  }

}

/** Executes revertIfControlled for WarRichTextEditor. */
export function revertIfControlled(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  if (host.value === undefined || !internals.core) return;
  const hostDoc = resolveLoadableValue(host, host.value);
  if (hostDoc)
    internals.core.setValue(hostDoc, { origin: 'external', keepHistory: true });

}

/** Executes handleEditorFirstUpdated for WarRichTextEditor. */
export function handleEditorFirstUpdated(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  internals.surface = host.renderRoot.querySelector<HTMLElement>('.surface');
  internals.ready = true;
  renderEditorView(host);
  addDocumentListeners(host);
  if (host.autoFocus) host.focus();
  fireEditorEvent(host, 'ready', {}, 'onReady', []);

}

/** Executes handleEditorUpdated for WarRichTextEditor. */
export function handleEditorUpdated(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  internals.surface = host.renderRoot.querySelector<HTMLElement>('.surface');
  renderEditorView(host);

}
