/**
 * Per-pane state payloads (DOCK-A01-F20, issue #288).
 *
 * Framework-free and DOM-free. A pane can contribute a small JSON object
 * (scroll position, filter, ...) that is stored as `paneState` on the pane
 * and handed back on restore.
 *
 * Save: `collect` asks `getPaneState(paneId)` once per pane. A hook result of
 * `undefined` means "not mounted": the last known state is kept (from an
 * earlier hook result, `updatePaneState`, or the loaded layout). A throwing
 * hook skips that pane's state and the save continues.
 *
 * Restore: `load` remembers the stored states; `paneMounted(paneId)` delivers
 * the state through `setPaneState` once. Call it when real content mounts, so
 * a placeholder pane receives its state on hydration.
 *
 * Payloads must be plain JSON (no undefined, functions, non-finite numbers,
 * class instances or cycles) and at most `maxPaneStateBytes` UTF-8 bytes.
 */
import { getPanes, type DockNode, type DockPane } from './document-area.js';
import type { DockLayout } from './layout.js';

export const DEFAULT_MAX_PANE_STATE_BYTES = 16384;

export type PaneStateDiagnosticCode =
  | 'too-large'
  | 'not-serializable'
  | 'hook-error';

export interface PaneStateDiagnostic {
  code: PaneStateDiagnosticCode;
  paneId: string;
  message: string;
  bytes?: number | undefined;
}

export interface PaneStateOptions {
  /** Returns the state of a mounted pane, or undefined when not mounted. */
  getPaneState?: (paneId: string) => unknown;
  /** Receives the stored state after the pane has mounted. */
  setPaneState?: (paneId: string, state: unknown) => void;
  /** Default: DEFAULT_MAX_PANE_STATE_BYTES. */
  maxPaneStateBytes?: number;
  /** Called for every diagnostic, in addition to the returned list. */
  onWarning?: (diagnostic: PaneStateDiagnostic) => void;
}

export interface PaneStateSaveOptions {
  /** Default: true. When false, paneState is stripped and no hook is called. */
  includePaneState?: boolean;
}

export interface PaneStateSaveResult {
  layout: DockLayout;
  /** Suitable for the beforeSave diagnostics. */
  diagnostics: PaneStateDiagnostic[];
}

export interface PaneStateStore {
  /** Records the latest state of a pane; undefined clears it. */
  updatePaneState(paneId: string, state: unknown): void;
  collect(layout: DockLayout, options?: PaneStateSaveOptions): PaneStateSaveResult;
  load(layout: DockLayout, options?: PaneStateSaveOptions): void;
  /** Delivers pending state through setPaneState. Returns true if delivered. */
  paneMounted(paneId: string): boolean;
}

function check(value: unknown, path: Set<object>): boolean {
  if (value === null) return true;
  switch (typeof value) {
    case 'string':
    case 'boolean':
      return true;
    case 'number':
      return Number.isFinite(value);
    case 'object':
      break;
    default:
      return false;
  }
  const obj = value as object;
  if (path.has(obj)) return false;
  path.add(obj);
  let ok: boolean;
  if (Array.isArray(obj)) {
    ok = obj.every((item) => check(item, path));
  } else {
    const proto = Object.getPrototypeOf(obj) as unknown;
    ok =
      (proto === Object.prototype || proto === null) &&
      Object.values(obj).every((item) => check(item, path));
  }
  path.delete(obj);
  return ok;
}

/** True when the value is plain JSON data that round-trips exactly. */
export function isSerializableState(value: unknown): boolean {
  return check(value, new Set());
}

function utf8Length(text: string): number {
  let bytes = 0;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code < 0x80) {
      bytes += 1;
    } else if (code < 0x800) {
      bytes += 2;
    } else if (code >= 0xd800 && code <= 0xdbff) {
      const next = text.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        bytes += 4;
        i++;
      } else {
        bytes += 3;
      }
    } else {
      bytes += 3;
    }
  }
  return bytes;
}

function describe(cause: unknown): string {
  return cause instanceof Error ? cause.message : String(cause);
}

function mapPanes(node: DockNode, fn: (pane: DockPane) => DockPane): DockNode {
  const out: DockNode = { ...node };
  if (Array.isArray(node.panes)) out.panes = node.panes.map(fn);
  if (Array.isArray(node.children)) {
    out.children = node.children.map((child) => mapPanes(child, fn));
  }
  return out;
}

export function createPaneStateStore(
  options: PaneStateOptions = {},
): PaneStateStore {
  const max = options.maxPaneStateBytes ?? DEFAULT_MAX_PANE_STATE_BYTES;
  const cache = new Map<string, unknown>();
  const pending = new Map<string, unknown>();

  const warn = (list: PaneStateDiagnostic[], diagnostic: PaneStateDiagnostic) => {
    list.push(diagnostic);
    options.onWarning?.(diagnostic);
  };

  const resolveOne = (
    pane: DockPane,
    diagnostics: PaneStateDiagnostic[],
  ): { state: unknown } | undefined => {
    const id = pane.id;
    let candidate: unknown;
    let fromHook = false;
    if (options.getPaneState) {
      try {
        candidate = options.getPaneState(id);
      } catch (cause) {
        warn(diagnostics, {
          code: 'hook-error',
          paneId: id,
          message: `getPaneState threw for pane "${id}": ${describe(cause)}. Its state was skipped.`,
        });
        return undefined;
      }
      fromHook = candidate !== undefined;
    }
    if (!fromHook) candidate = cache.has(id) ? cache.get(id) : pane.paneState;
    if (candidate === undefined) return undefined;
    if (!isSerializableState(candidate)) {
      warn(diagnostics, {
        code: 'not-serializable',
        paneId: id,
        message: `State of pane "${id}" is not JSON-serializable and was omitted.`,
      });
      return undefined;
    }
    const json = JSON.stringify(candidate);
    const bytes = utf8Length(json);
    if (bytes > max) {
      warn(diagnostics, {
        code: 'too-large',
        paneId: id,
        bytes,
        message: `State of pane "${id}" is ${bytes} bytes, above the limit of ${max}; it was omitted.`,
      });
      return undefined;
    }
    if (fromHook) cache.set(id, JSON.parse(json) as unknown);
    return { state: JSON.parse(json) as unknown };
  };

  return {
    updatePaneState(paneId, state) {
      if (state === undefined) cache.delete(paneId);
      else cache.set(paneId, state);
    },

    collect(layout, saveOptions = {}) {
      const include = saveOptions.includePaneState ?? true;
      const diagnostics: PaneStateDiagnostic[] = [];
      const resolved = new Map<string, { state: unknown } | undefined>();
      const resolve = (pane: DockPane) => {
        if (resolved.has(pane.id)) return resolved.get(pane.id);
        const result = resolveOne(pane, diagnostics);
        resolved.set(pane.id, result);
        return result;
      };
      const root = mapPanes(layout.root, (pane) => {
        const next: DockPane = { ...pane };
        delete next.paneState;
        if (include) {
          const result = resolve(pane);
          if (result) next.paneState = result.state;
        }
        return next;
      });
      return { layout: { ...layout, root }, diagnostics };
    },

    load(layout, loadOptions = {}) {
      cache.clear();
      pending.clear();
      if (!(loadOptions.includePaneState ?? true)) return;
      for (const pane of getPanes(layout.root)) {
        if (pane.paneState === undefined) continue;
        if (!isSerializableState(pane.paneState)) {
          options.onWarning?.({
            code: 'not-serializable',
            paneId: pane.id,
            message: `Stored state of pane "${pane.id}" is not JSON-serializable and was ignored.`,
          });
          continue;
        }
        const json = JSON.stringify(pane.paneState);
        cache.set(pane.id, JSON.parse(json) as unknown);
        pending.set(pane.id, JSON.parse(json) as unknown);
      }
    },

    paneMounted(paneId) {
      if (!pending.has(paneId) || !options.setPaneState) return false;
      const state = pending.get(paneId);
      pending.delete(paneId);
      try {
        options.setPaneState(paneId, state);
        return true;
      } catch (cause) {
        options.onWarning?.({
          code: 'hook-error',
          paneId,
          message: `setPaneState threw for pane "${paneId}": ${describe(cause)}.`,
        });
        return false;
      }
    },
  };
}