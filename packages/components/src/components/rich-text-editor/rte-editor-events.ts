import { renderEditorView, applyDomSelection } from './rte-editor-dom-sync.js';
import { syncEditorToolbar } from './rte-editor-toolbar.js';
import { checkMarkStateChange } from './rte-editor-marks.js';
import { syncEditorFormValue } from './rte-editor-io.js';
import { revertIfControlled } from './rte-editor-lifecycle.js';
import type { Meta } from './rte-editor-constants.js';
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
import { mountEditorCore } from './rte-editor-mount.js';

/** Executes getCore for WarRichTextEditor. */
export function getCore(host: RichTextEditorHost): RichTextCore {
  const internals = getRichTextEditorInternals(host);
  if (!internals.core) mountEditorCore(host);
  return internals.core!;

}

/** The immutable editor state. */
export function getState(host: RichTextEditorHost): WarRichTextEditorState {
  return host.core.state;

}

/** Executes getIsComposing for WarRichTextEditor. */
export function getIsComposing(host: RichTextEditorHost): boolean {
  const internals = getRichTextEditorInternals(host);
  return internals.core?.isComposing ?? false;

}

/** Executes getLoadError for WarRichTextEditor. */
export function getLoadError(host: RichTextEditorHost): unknown {
  const internals = getRichTextEditorInternals(host);
  return internals.lastLoadError;

}

/** Executes fireEditorEvent for WarRichTextEditor. */
export function fireEditorEvent(host: RichTextEditorHost, name: string, detail: unknown, callback: Extract<keyof WarRichTextEditor, `on${string}`>, args?: unknown[],): void {
  const cb = host[callback] as unknown;
  if (typeof cb === 'function')
    (cb as (...a: unknown[]) => void)(...(args ?? [detail]));
  host.emit(name, detail);

}

/** Subscribes to core transaction, change, and selection events. */
export function subscribeCoreMutationEvents(host: RichTextEditorHost, core: RichTextCore): (() => void)[] {
  return [
    core.on(
      'transaction',
      (p: {
        transaction: WarRichTextEditorTransaction;
        state: WarRichTextEditorState;
        origin: WarRichTextEditorOrigin;
      }) => {
        fireEditorEvent(host, 
          'transaction',
          { transaction: p.transaction, state: p.state, origin: p.origin },
          'onTransaction',
        );
        renderEditorView(host);
        syncEditorToolbar(host);
        checkMarkStateChange(host);
      },
    ),
    core.on('change', (e: WarRichTextEditorChange) => {
      syncEditorFormValue(host);
      fireEditorEvent(host, 'change', e, 'onValueChange', [e.value, e]);
      revertIfControlled(host);
    }),
    core.on(
      'selection',
      (p: {
        selection: WarRichTextEditorSelection;
        origin: WarRichTextEditorOrigin;
      }) => {
        fireEditorEvent(host, 
          'selectionchange',
          { selection: p.selection, origin: p.origin },
          'onSelectionChange',
        );
        applyDomSelection(host);
        syncEditorToolbar(host);
        checkMarkStateChange(host);
      },
    ),
  ];
}

/** Subscribes to core rejection, normalization, editable, composition, and error events. */
export function subscribeCoreDiagnosticEvents(host: RichTextEditorHost, core: RichTextCore): (() => void)[] {
  return [
    core.on('rejected', (p: WarRichTextEditorRejection) =>
      fireEditorEvent(host, 
        'transactionrejected',
        { reason: p.reason, origin: p.origin },
        'onTransactionRejected',
        [p],
      ),
    ),
    core.on(
      'normalize',
      (p: { report: WarRichTextEditorNormalizationReport; origin: string }) =>
        fireEditorEvent(host, 'normalize', p, 'onNormalize'),
    ),
    core.on(
      'editable',
      (p: { editable: boolean; readOnly: boolean; disabled: boolean }) =>
        fireEditorEvent(host, 'editablechange', p, 'onEditableChange'),
    ),
    core.on('composition', (p: { composing: boolean }) => {
      fireEditorEvent(host, 
        p.composing ? 'compositionstart' : 'compositionend',
        p,
        p.composing ? 'onCompositionStart' : 'onCompositionEnd',
      );
    }),
    core.on('attributeError', (i: WarRichTextEditorAttrIssue) =>
      fireEditorEvent(host, 'attributeerror', i, 'onAttributeError'),
    ),
    core.on('error', (p: Meta) => fireEditorEvent(host, 'error', p, 'onEditorError')),
  ];
}
