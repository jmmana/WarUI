import { type PropertyValues } from 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './rte-commands.js';
import { RichTextCore, parseContent } from './rte-core.js';
import { docEquals, normalizeDoc } from './rte-doc.js';
import './rte-serialize.js';
import './rte-schema.js';
import './rte-state.js';
import './rte-marks.js';
import './rte-styles.js';
import './rte-view.js';
import '../../base/features.js';

import { type RichTextEditorHost } from './rte-editor-host.js';
import { getRichTextEditorInternals } from './rte-editor-internals.js';
import { type Meta } from './rte-editor-constants.js';
import './rte-editor-document.js';
import { addDocumentListeners, removeDocumentListeners, renderEditorView } from './rte-editor-dom-sync.js';
import { fireEditorEvent } from './rte-editor-events.js';
import { mountEditorCore } from './rte-editor-mount.js';

/** Executes handleEditorConnectedCallback for WarRichTextEditor. */
export function handleEditorConnectedCallback(host: RichTextEditorHost): void {
  const internals = getRichTextEditorInternals(host);
  if (internals.core) {
    // Moved in the page: listen to the selection again.
    if (internals.surface) {
      internals.ready = true;
      addDocumentListeners(host);
    }
    return;
  }
  mountEditorCore(host);
  internals.mountedRaw = host.value ?? host.defaultValue;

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

/**
 * True when content arrived after the core mounted on connect but before the
 * first render, as the React adapter does from its layout effect.
 */
function hasLateContent(host: RichTextEditorHost, changed: PropertyValues): boolean {
  if (host.hasUpdated || !(changed.has('value') || changed.has('defaultValue'))) return false;
  return (host.value ?? host.defaultValue) !== getRichTextEditorInternals(host).mountedRaw;
}

/** Executes handleEditorWillUpdate. */
export function handleEditorWillUpdate(host: RichTextEditorHost, changed: PropertyValues): void {
  const internals = getRichTextEditorInternals(host);
  const core = internals.core;
  if (!core) return;
  if (hasLateContent(host, changed)) {
    mountEditorCore(host);
    return;
  }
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
