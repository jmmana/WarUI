import { normalizeDoc, textContent } from './rte-doc.js';
import type { RichTextNode } from './rte-schema.js';
import { RichTextMapping, RichTextStep, RichTextTransaction, mapSelection, selEquals, validSelection, type RichTextSelection, type RichTextState } from './rte-state.js';
import type { RichTextHistoryEntry, RichTextEventName, Listener } from './rte-engine-types.js';
import { RichTextLoadError, parseContent } from './rte-engine-constants.js';
import type { RichTextCoreHost } from './rte-engine-host.js';
import type { RichTextCore } from './rte-engine.js';

/** Executes load for RichTextCore. */
export function load(host: RichTextCoreHost, value: unknown): RichTextNode {
  const raw = parseContent(value, host.schema);
  const errors = host.schema.validate(raw);
  if (host.options.strictMode && errors.length) {
    const entries = errors.map((e) => ({
      path: e.split(':')[0]!,
      rule: 'invalid',
      action: 'reject',
      detail: e,
    }));
    throw new RichTextLoadError(`Invalid document: ${errors.join('; ')}`, {
      changed: true,
      entries,
    });
  }
  if (host.options.normalizeOnLoad === false && !errors.length) return raw;
  const { doc, report } = normalizeDoc(host.schema, raw, {
    attrPolicy: host.options.attrPolicy ?? 'coerce',
    onAttrIssue: (i) => host.emit('attributeError', i),
  });
  host.loadReport = report;
  if (report.changed)
    queueMicrotask(() => host.emit('normalize', { report, origin: 'load' }));
  return doc;
}

/** Computes state for RichTextCore. */
export function state(host: RichTextCoreHost): RichTextState {
  return host.current;
}

/** Computes doc for RichTextCore. */
export function doc(host: RichTextCoreHost): RichTextNode {
  return host.current.doc;
}

/** Computes isComposing for RichTextCore. */
export function isComposing(host: RichTextCoreHost): boolean {
  return host.composing;
}

/** Computes editable for RichTextCore. */
export function editable(host: RichTextCoreHost): boolean {
  return (
    (host.options.editable ?? true) &&
    !host.options.readOnly &&
    !host.options.disabled
  );
}

/** Executes setMode for RichTextCore. */
export function setMode(host: RichTextCoreHost, mode: { editable?: boolean; readOnly?: boolean; disabled?: boolean; }): void {
  Object.assign(host.options, mode);
  host.emit('editable', {
    editable: host.editable,
    readOnly: !!host.options.readOnly,
    disabled: !!host.options.disabled,
  });
}

/** Executes on for RichTextCore. */
export function on(host: RichTextCoreHost, event: RichTextEventName, fn: Listener): () => void {
  const set = host.listeners.get(event) ?? new Set();
  set.add(fn);
  host.listeners.set(event, set);
  return () => set.delete(fn);
}

/** Executes emit for RichTextCore. */
export function emit(host: RichTextCoreHost, event: RichTextEventName, payload: unknown): void {
  for (const fn of [...(host.listeners.get(event) ?? [])])
    fn(payload as never);
}

/** Executes getValue for RichTextCore. */
export function getValue(host: RichTextCoreHost): RichTextNode {
  return host.current.doc;
}

/** Computes text for RichTextCore. */
export function text(host: RichTextCoreHost): string {
  return textContent(host.current.doc);
}

/** Computes textLength for RichTextCore. */
export function textLength(host: RichTextCoreHost): number {
  return host.text.length;
}

/** Executes createTransaction for RichTextCore. */
export function createTransaction(host: RichTextCoreHost): RichTextTransaction {
  return host.current.tr;
}

/** Computes history for RichTextCore. */
export function history(host: RichTextCoreHost): { readonly depth: number; readonly redoDepth: number; readonly groupDelay: number; readonly stack: readonly RichTextHistoryEntry[]; } {
  const live = <T>(read: () => T): PropertyDescriptor => ({
    get: read,
    enumerable: true,
  });
  return Object.defineProperties(
    {} as {
      readonly depth: number;
      readonly redoDepth: number;
      readonly groupDelay: number;
      readonly stack: readonly RichTextHistoryEntry[];
    },
    {
      depth: live(() => host.undoStack.length),
      redoDepth: live(() => host.redoStack.length),
      groupDelay: live(() => host.options.groupDelay ?? 500),
      stack: live(() => host.undoStack),
    },
  );
}

/** Executes canUndo for RichTextCore. */
export function canUndo(host: RichTextCoreHost): boolean {
  return host.undoStack.length > 0;
}

/** Executes canRedo for RichTextCore. */
export function canRedo(host: RichTextCoreHost): boolean {
  return host.redoStack.length > 0;
}

/** Executes closeHistoryGroup for RichTextCore. */
export function closeHistoryGroup(host: RichTextCoreHost): void {
  const last = host.undoStack[host.undoStack.length - 1];
  if (last) last.closed = true;
}

/** Executes clearHistory for RichTextCore. */
export function clearHistory(host: RichTextCoreHost): void {
  host.undoStack = [];
  host.redoStack = [];
  host.emit('history', { depth: 0 });
}

/** Executes record for RichTextCore. */
export function record(host: RichTextCoreHost, tr: RichTextTransaction, selBefore: RichTextSelection, selAfter: RichTextSelection, from: number,): void {
  const inverse = tr.steps
    .slice(from)
    .map((s, i) => s.invert(tr.removed[from + i]!))
    .reverse();
  if (!inverse.length) return;
  const last = host.undoStack[host.undoStack.length - 1];
  const delay = host.options.groupDelay ?? 500;
  const formatting = tr.getMeta('formatting') === true;
  const continues =
    last &&
    !last.closed &&
    !formatting &&
    !last.formatting &&
    delay > 0 &&
    tr.time - last.time <= delay &&
    !tr.getMeta('newHistoryGroup') &&
    selEquals(last.selAfter, selBefore);
  if (continues) {
    last.steps = [...inverse, ...last.steps];
    last.selAfter = selAfter;
    last.time = tr.time;
  } else
    host.undoStack.push({
      steps: inverse,
      selBefore,
      selAfter,
      time: tr.time,
      closed: false,
      ...(formatting ? { formatting } : {}),
    });
  const depth = host.options.historyDepth ?? 100;
  while (host.undoStack.length > depth) host.undoStack.shift();
  host.redoStack = [];
}

/** Executes rebase for RichTextCore. */
export function rebase(host: RichTextCoreHost, mapping: RichTextMapping): void {
  const fix = (stack: RichTextHistoryEntry[]): RichTextHistoryEntry[] =>
    stack
      .map((e) => ({
        ...e,
        steps: e.steps
          .map((s) => s.mapThrough(mapping))
          .filter((s): s is RichTextStep => s !== null),
        selBefore: mapSelection(e.selBefore, mapping),
        selAfter: mapSelection(e.selAfter, mapping),
      }))
      .filter((e) => e.steps.length > 0);
  host.undoStack = fix(host.undoStack);
  host.redoStack = fix(host.redoStack);
}

/** Executes travel for RichTextCore. */
export function travel(host: RichTextCoreHost, from: RichTextHistoryEntry[], to: RichTextHistoryEntry[], origin: string,): boolean {
  const entry = from[from.length - 1];
  if (!entry) return false;
  const tr = host.current.tr;
  for (const s of entry.steps) if (!tr.step(s)) return false;
  from.pop();
  tr.setMeta('addToHistory', false).setMeta('history', origin);
  const sel = validSelection(tr.doc, host.schema, entry.selBefore);
  tr.setSelection(sel);
  const selBefore = host.current.selection;
  host.commit(tr, 'history', { skipChecks: true });
  to.push({
    steps: tr.inverted(),
    selBefore,
    selAfter: sel,
    time: Date.now(),
    closed: true,
  });
  const keep = entry.selBefore;
  void keep;
  host.emit('history', {
    depth: host.undoStack.length,
    redoDepth: host.redoStack.length,
    action: origin,
  });
  return true;
}

/** Executes undo for RichTextCore. */
export function undo(host: RichTextCoreHost): boolean {
  return host.travel(host.undoStack, host.redoStack, 'undo');
}

/** Executes redo for RichTextCore. */
export function redo(host: RichTextCoreHost): boolean {
  return host.travel(host.redoStack, host.undoStack, 'redo');
}
