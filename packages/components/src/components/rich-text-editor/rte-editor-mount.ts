import { subscribeCoreMutationEvents, subscribeCoreDiagnosticEvents } from './rte-editor-events.js';
import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './rte-commands.js';
import { RichTextCore, type RichTextCoreOptions } from './rte-core.js';
import './rte-doc.js';
import { fromJSON, migrateDocument } from './rte-serialize.js';
import { createSchema, richTextFullSpec, richTextHeadlineSpec, richTextMinimalSpec, richTextSchema, type RichTextSchema } from './rte-schema.js';
import './rte-state.js';
import './rte-marks.js';
import './rte-styles.js';
import './rte-view.js';
import type { WarRichTextEditorSchemaSpec } from './rte-public.js';
import '../../base/features.js';

import { type RichTextEditorHost } from './rte-editor-host.js';
import { getRichTextEditorInternals } from './rte-editor-internals.js';
import { type Meta } from './rte-editor-constants.js';
import './rte-editor-document.js';
import './rte-editor-dom-sync.js';
import { fireEditorEvent } from './rte-editor-events.js';
import { syncEditorFormValue } from './rte-editor-io.js';
import './rte-editor-lifecycle.js';
import './rte-editor-marks.js';
import './rte-editor-toolbar.js';

/** Executes getResolvedSchema for WarRichTextEditor. */
export function getResolvedSchema(host: RichTextEditorHost): RichTextSchema {
  const s = host.schema;
  if (!s || s === 'full')
    return host.markOptions?.code?.excludes === false
      ? createSchema({
          ...richTextFullSpec,
          marks: { ...richTextFullSpec.marks, code: {} },
        })
      : richTextSchema;
  if (s === 'minimal') return createSchema(richTextMinimalSpec);
  if (s === 'headline') return createSchema(richTextHeadlineSpec);
  if ('nodes' in (s as object) && !('createDefault' in (s as object)))
    return createSchema(s as WarRichTextEditorSchemaSpec);
  return s as RichTextSchema;

}

/** Executes buildCoreOptions for WarRichTextEditor. */
export function buildCoreOptions(host: RichTextEditorHost, value: unknown): RichTextCoreOptions {
  const internals = getRichTextEditorInternals(host);
  return {
    schema: internals.schemaCache,
    value,
    normalizeOnLoad: host.normalizeOnLoad,
    strictMode: host.strictMode,
    attrPolicy: host.attrPolicy,
    historyDepth: host.historyDepth,
    groupDelay: host.groupDelay,
    clearHistoryOnExternal: host.clearHistoryOnExternal,
    editable: host.editable,
    readOnly: host.readOnly,
    disabled: host.disabled,
    allowApiChangesWhenReadOnly: host.allowApiChangesWhenReadOnly,
    ...(host.maxLength !== undefined ? { maxLength: host.maxLength } : {}),
    ...(host.filterTransaction
      ? { filterTransaction: host.filterTransaction }
      : {}),
    ...(host.appendTransaction
      ? { appendTransaction: host.appendTransaction }
      : {}),
    ...(host.normalizers ? { normalizers: host.normalizers } : {}),
    ...(host.commands ? { commands: host.commands } : {}),
    deferDuringComposition: host.deferDuringComposition,
    changeDebounce: host.changeDebounce,
    coalesce: host.coalesceChanges,
    atomBackspace: host.atomBackspace,
    keepStoredMarks: host.keepStoredMarks,
  };

}

/** Executes mountEditorCore for WarRichTextEditor. */
/** Runs schema migrations on an initial envelope value when `schemaVersion` is configured. */
function migrateInitialContent(host: RichTextEditorHost, raw: unknown): unknown {
  const internals = getRichTextEditorInternals(host);
  let migrated: unknown = raw;
  if (
    raw &&
    typeof raw === 'object' &&
    !Array.isArray(raw) &&
    (raw as Meta)['format'] === 'warui-richtext' &&
    host.schemaVersion !== undefined
  ) {
    try {
      const { doc, report } = migrateDocument(
        internals.schemaCache,
        fromJSON(internals.schemaCache, raw),
        host.migrations ?? {},
        host.schemaVersion,
        { failOnMissing: host.failOnMissingMigration },
      );
      migrated = doc;
      queueMicrotask(() => fireEditorEvent(host, 'migrate', report, 'onMigrate'));
    } catch (e) {
      internals.lastLoadError = e;
      queueMicrotask(() =>
        fireEditorEvent(host, 
          'error',
          { code: 'migration', message: (e as Error).message },
          'onEditorError',
        ),
      );
      migrated = undefined;
    }
  }
  return migrated;
}

/** Executes mountEditorCore. */
export function mountEditorCore(host: RichTextEditorHost, initial?: unknown): void {
  const internals = getRichTextEditorInternals(host);
  teardownEditorCore(host);
  const codeExcludes = host.markOptions?.code?.excludes !== false;
  if (
    internals.schemaKey !== host.schema ||
    !internals.schemaCache ||
    internals.builtExcludes !== codeExcludes
  ) {
    internals.builtExcludes = codeExcludes;
    internals.schemaCache = host.resolvedSchema;
    internals.schemaKey = host.schema;
  }
  const raw =
    initial !== undefined
      ? initial
      : host.value !== undefined
        ? host.value
        : host.defaultValue;
  const migrated = migrateInitialContent(host, raw);
  try {
    internals.core = new RichTextCore(buildCoreOptions(host, migrated));
    internals.lastLoadError = undefined;
  } catch (e) {
    internals.lastLoadError = e;
    internals.core = new RichTextCore({
      ...buildCoreOptions(host, undefined),
      strictMode: false,
    });
    queueMicrotask(() =>
      fireEditorEvent(host, 
        'error',
        { code: 'load', message: (e as Error).message },
        'onEditorError',
      ),
    );
  }
  const core = internals.core;
  internals.unsubscribe = [...subscribeCoreMutationEvents(host, core), ...subscribeCoreDiagnosticEvents(host, core)];
  internals.map = new WeakMap();
  syncEditorFormValue(host);

}

/** Executes teardownEditorCore for WarRichTextEditor. */
export function teardownEditorCore(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  clearTimeout(internals.markStateTimer);
  internals.markStateTimer = undefined;
  internals.markStateSig = '';
  for (const u of internals.unsubscribe) u();
  internals.unsubscribe = [];
  internals.core?.destroy();
  internals.core = undefined;

}
