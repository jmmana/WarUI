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
import { removeDocumentListeners, renderEditorView } from './rte-editor-dom-sync.js';
import { fireEditorEvent } from './rte-editor-events.js';
import { mountEditorCore, teardownEditorCore } from './rte-editor-mount.js';

/** The current document. */
export function getValue(host: RichTextEditorHost): WarRichTextEditorNode {
  return host.core.getValue();

}

/** Replaces the document programmatically. Returns false when unchanged or rejected. */
export function setValue(host: RichTextEditorHost, value: WarRichTextEditorNode | string | readonly WarRichTextEditorNode[], origin: WarRichTextEditorOrigin = 'api',): boolean {
  const internals = getRichTextEditorInternals(host);
  try {
    return host.core.setValue(value, {
      origin,
      keepHistory: origin !== 'external',
    });
  } catch (e) {
    internals.lastLoadError = e;
    fireEditorEvent(host, 
      'error',
      {
        code: 'load',
        message: (e as Error).message,
        report: e instanceof RichTextLoadError ? e.report : undefined,
      },
      'onEditorError',
    );
    return false;
  }

}

/** Normalizes a document and returns the repaired document with a report. */
export function normalize(host: RichTextEditorHost, value?: WarRichTextEditorNode): { value: WarRichTextEditorNode; report: WarRichTextEditorNormalizationReport; } {
  const { doc, report } = normalizeDoc(
    host.core.schema,
    value ?? host.core.getValue(),
    { attrPolicy: host.attrPolicy },
  );
  return { value: doc, report };

}

/** Loads untrusted JSON: repairs it and reports every repair, or in strict mode throws and keeps the old document. */
export function loadValue(host: RichTextEditorHost, value: unknown): { ok: boolean; report: WarRichTextEditorNormalizationReport; error?: string; } {
  const core = host.core;
  const raw = parseContent(value, core.schema);
  if (host.strictMode) {
    const errors = core.schema.validate(raw);
    if (errors.length) {
      const message = `Invalid document: ${errors.join('; ')}`;
      fireEditorEvent(host, 'error', { code: 'strict', message }, 'onEditorError');
      return {
        ok: false,
        report: {
          changed: true,
          entries: errors.map((e) => ({
            path: e.split(':')[0]!,
            rule: 'invalid',
            action: 'reject',
            detail: e,
          })),
        },
        error: message,
      };
    }
  }
  const { doc, report } = normalizeDoc(core.schema, raw, {
    attrPolicy: host.attrPolicy,
  });
  if (report.changed)
    fireEditorEvent(host, 'normalize', { report, origin: 'load' }, 'onNormalize');
  const ok = core.setValue(doc, { origin: 'api', keepHistory: true });
  return { ok: ok || !report.changed, report };

}

/** Replaces the document and discards history, like a fresh mount. */
export function remount(host: RichTextEditorHost, value?: WarRichTextEditorNode | string): void {
  mountEditorCore(host, value ?? host.defaultValue);
  renderEditorView(host);
  fireEditorEvent(host, 'ready', {}, 'onReady', []);

}

/** Restores the default value. */
export function reset(host: RichTextEditorHost): void {
  host.remount(host.defaultValue);

}

/** Removes listeners and the editor's DOM. */
export function destroy(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  removeDocumentListeners(host);
  teardownEditorCore(host);
  internals.surface?.replaceChildren();
  internals.ready = false;

}

/** Executes getIsDestroyed for WarRichTextEditor. */
export function getIsDestroyed(host: RichTextEditorHost): boolean {
  const internals = getRichTextEditorInternals(host);
  return internals.core === undefined;

}
