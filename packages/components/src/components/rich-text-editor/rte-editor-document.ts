import 'lit';
import '../../base/registration.js';
import '../../base/war-element.js';
import './rte-commands.js';
import { RichTextLoadError, parseContent } from './rte-core.js';
import { normalizeDoc } from './rte-doc.js';
import './rte-serialize.js';
import './rte-schema.js';
import './rte-state.js';
import './rte-marks.js';
import './rte-styles.js';
import './rte-view.js';
import type { WarRichTextEditorNode, WarRichTextEditorNormalizationReport, WarRichTextEditorOrigin } from './rte-public.js';
import '../../base/features.js';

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
