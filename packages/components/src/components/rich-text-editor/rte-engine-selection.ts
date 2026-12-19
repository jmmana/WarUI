import type { RichTextSchema } from './rte-schema.js';
import type { RichTextToken } from './rte-doc.js';
import { devWarn } from '../../base/dev-warn.js';
import { docEquals, textblocks, tokensOf } from './rte-doc.js';
import { runCommand } from './rte-commands.js';
import type { RichTextMark } from './rte-schema.js';
import { RichTextMapping, RichTextStep, nearestTextPos, selEquals, selRange, textSel, validSelection, type RichTextOrigin, type RichTextSelection } from './rte-state.js';
import type { RichTextBookmark } from './rte-engine-types.js';
import { diffStep, RichTextTrackedPosition } from './rte-engine-constants.js';
import type { RichTextCoreHost } from './rte-engine-host.js';
import type { RichTextCore } from './rte-engine.js';

/** Executes run for RichTextCore. */
export function run(host: RichTextCoreHost, name: string, ...args: unknown[]): boolean {
  const r = runCommand(host.current, host.commands, name, args);
  if (!r.ok || !r.tr) return false;
  return host.dispatch(r.tr, 'api');
}

/** Executes runAsUser for RichTextCore. */
export function runAsUser(host: RichTextCoreHost, name: string, ...args: unknown[]): boolean {
  const r = runCommand(host.current, host.commands, name, args);
  if (!r.ok || !r.tr) return false;
  return host.dispatch(r.tr, 'user');
}

/** Executes canExecute for RichTextCore. */
export function canExecute(host: RichTextCoreHost, name: string, ...args: unknown[]): boolean {
  return runCommand(host.current, host.commands, name, args).ok;
}

/** Executes insertText for RichTextCore. */
export function insertText(host: RichTextCoreHost, text: string, origin: RichTextOrigin = 'user', marks?: readonly RichTextMark[] | null,): boolean {
  const r = runCommand(
    host.current,
    host.commands,
    'insertText',
    marks ? [text, marks] : [text],
  );
  if (!r.ok || !r.tr) return false;
  return host.dispatch(r.tr, origin);
}

/** Executes setValue for RichTextCore. */
export function setValue(host: RichTextCoreHost, value: unknown, options: { origin?: RichTextOrigin; keepHistory?: boolean } = {},): boolean {
  const origin = options.origin ?? 'external';
  if (
    host.composing &&
    host.options.deferDuringComposition !== false &&
    origin === 'external'
  ) {
    host.deferred.push(() => void host.setValue(value, options));
    return true;
  }
  const doc = host.load(value);
  if (docEquals(doc, host.current.doc)) return false;
  const step = diffStep(host.current.doc, doc);
  if (!step) return false;
  const tr = host.current.tr;
  tr.step(step);
  tr.setMeta('origin', origin);
  const clear =
    origin === 'external' &&
    !options.keepHistory &&
    (host.options.clearHistoryOnExternal ?? true);
  if (clear) tr.setMeta('addToHistory', false);
  const ok = host.commit(tr, origin, { skipChecks: false });
  if (ok && clear) host.clearHistory();
  return ok;
}

/** Executes setSelection for RichTextCore. */
export function setSelection(host: RichTextCoreHost, sel: RichTextSelection, origin: RichTextOrigin = 'api'): void {
  const fixed = validSelection(host.current.doc, host.schema, sel);
  if (!selEquals(fixed, sel))
    devWarn(
      'war-rich-text-editor',
      `Selection ${JSON.stringify(sel)} is not valid in the document and was moved.`,
    );
  const tr = host.current.tr.setSelection(fixed);
  if (host.options.keepStoredMarks && host.current.storedMarks)
    tr.setStoredMarks(host.current.storedMarks);
  host.commit(tr, origin, { skipChecks: true });
}

/** Executes setTextSelection for RichTextCore. */
export function setTextSelection(host: RichTextCoreHost, anchor: number, head = anchor, origin: RichTextOrigin = 'api',): void {
  const size = tokensOf(host.current.doc).length;
  const clamp = (n: number): number => Math.min(size, Math.max(0, n));
  if (clamp(anchor) !== anchor || clamp(head) !== head)
    devWarn(
      'war-rich-text-editor',
      `Position ${anchor}-${head} is out of range 0-${size} and was clamped.`,
    );
  host.setSelection(textSel(clamp(anchor), clamp(head)), origin);
}

/** Executes selectionRange for RichTextCore. */
export function selectionRange(host: RichTextCoreHost): { from: number; to: number } {
  return selRange(host.current.selection, host.current.doc);
}

/** Executes trackPosition for RichTextCore. */
export function trackPosition(host: RichTextCoreHost, pos: number, assoc = 1): RichTextTrackedPosition {
  const t = new RichTextTrackedPosition(pos, assoc, (x) =>
    host.tracked.delete(x),
  );
  host.tracked.add(t);
  return t;
}

/** Executes getBookmark for RichTextCore. */
export function getBookmark(host: RichTextCoreHost): RichTextBookmark {
  const { selection } = host.current;
  if (selection.type !== 'text')
    return { selection, anchor: null, head: null };
  return {
    selection,
    anchor: host.trackPosition(selection.anchor!),
    head: host.trackPosition(selection.head!),
  };
}

/** Executes restoreBookmark for RichTextCore. */
export function restoreBookmark(host: RichTextCoreHost, b: RichTextBookmark): void {
  if (b.anchor && b.head) {
    host.setSelection(textSel(b.anchor.pos, b.head.pos));
    b.anchor.dispose();
    b.head.dispose();
  } else host.setSelection(b.selection);
}

/** Executes nearest for RichTextCore. */
export function nearest(host: RichTextCoreHost, pos: number): number | null {
  return nearestTextPos(host.current.doc, host.schema, pos);
}

/** Creates token-boundary predicates for navigating into and out of gap selections. */
function createGapQueries(schema: RichTextSchema, toks: RichTextToken[]) {
  const isTextOpen = (i: number): boolean =>
    toks[i]?.k === 'o' &&
    !!schema.nodes[(toks[i] as { type: string }).type]?.isTextblock;
  const closesTextblock = (closeIdx: number): boolean => {
    let depth = 0;
    for (let i = closeIdx; i >= 0; i--) {
      if (toks[i]!.k === 'c') depth++;
      else if (toks[i]!.k === 'o' && --depth === 0) return isTextOpen(i);
    }
    return true;
  };
  const blockLike = (i: number, forward: boolean): boolean => {
    const t = toks[i];
    if (!t) return false;
    if (t.k === 'l') return !schema.nodes[t.type]?.isInline;
    if (forward) return t.k === 'o' && !isTextOpen(i);
    return t.k === 'c' && !closesTextblock(i);
  };
  return { isTextOpen, closesTextblock, blockLike };
}

/** Executes moveGap for RichTextCore. */
export function moveGap(host: RichTextCoreHost, dir: -1 | 1): boolean {
  const { doc, selection: sel } = host.current;
  const toks = tokensOf(doc);
  const { isTextOpen, closesTextblock, blockLike } = createGapQueries(host.schema, toks);
  const gap = (pos: number): boolean => {
    host.setSelection({ type: 'gap', pos }, 'user');
    return true;
  };
  if (sel.type === 'text' && sel.anchor === sel.head) {
    const pos = sel.head!;
    const block = textblocks(doc, host.schema).find(
      (b) => b.start <= pos && pos <= b.end,
    );
    if (!block) return false;
    if (dir > 0 && pos === block.end && blockLike(block.end + 1, true))
      return gap(block.end + 1);
    if (dir < 0 && pos === block.start && blockLike(block.open - 1, false))
      return gap(block.open);
    return false;
  }
  if (sel.type === 'node') {
    const { from, to } = selRange(sel, doc);
    return gap(dir < 0 ? from : to);
  }
  if (sel.type === 'gap') {
    const pos = sel.pos!;
    if (dir > 0) {
      if (isTextOpen(pos))
        return (host.setSelection(textSel(pos + 1), 'user'), true);
      if (toks[pos]?.k === 'l' || toks[pos]?.k === 'o')
        return (host.setSelection({ type: 'node', from: pos }, 'user'), true);
    } else {
      const prev = toks[pos - 1];
      if (prev?.k === 'c' && closesTextblock(pos - 1))
        return (host.setSelection(textSel(pos - 1), 'user'), true);
      if (prev?.k === 'l')
        return (
          host.setSelection({ type: 'node', from: pos - 1 }, 'user'),
          true
        );
    }
  }
  return false;
}

/** Executes getVersion for RichTextCore. */
export function getVersion(host: RichTextCoreHost): number {
  return host.confirmedVersion;
}

/** Computes pendingSteps for RichTextCore. */
export function pendingSteps(host: RichTextCoreHost): readonly RichTextStep[] {
  return host.unconfirmed;
}

/** Executes acknowledge for RichTextCore. */
export function acknowledge(host: RichTextCoreHost, count: number): void {
  host.unconfirmed = host.unconfirmed.slice(count);
  host.confirmedVersion += count;
}

/** Executes applyRemoteSteps for RichTextCore. */
export function applyRemoteSteps(host: RichTextCoreHost, remote: readonly RichTextStep[]): boolean {
  let local = host.unconfirmed;
  for (const r of remote) {
    const through = new RichTextMapping(local.map((u) => u.map));
    const moved = r.mapThrough(through, -1);
    const rmap = new RichTextMapping([r.map]);
    local = local
      .map((u) => u.mapThrough(rmap, 1))
      .filter((u): u is RichTextStep => u !== null);
    if (moved) {
      const tr = host.current.tr;
      if (!tr.step(moved)) return false;
      tr.setMeta('addToHistory', false).setMeta('remote', true);
      host.commit(tr, 'remote', { skipChecks: true });
      host.rebaseOnly(tr.mapping);
    }
  }
  host.unconfirmed = local;
  host.confirmedVersion += remote.length;
  return true;
}

/** Executes rebaseOnly for RichTextCore. */
export function rebaseOnly(host: RichTextCoreHost, mapping: RichTextMapping): void {
  host.rebase(mapping);
}

/** Executes compositionStart for RichTextCore. */
export function compositionStart(host: RichTextCoreHost): void {
  host.composing = true;
  host.emit('composition', { composing: true });
}

/** Executes compositionEnd for RichTextCore. */
export function compositionEnd(host: RichTextCoreHost): void {
  host.composing = false;
  host.emit('composition', { composing: false });
  const queue = host.deferred;
  host.deferred = [];
  for (const f of queue) f();
}

/** Executes destroy for RichTextCore. */
export function destroy(host: RichTextCoreHost): void {
  host.destroyed = true;
  clearTimeout(host.changeTimer);
  host.listeners.clear();
  host.tracked.clear();
  host.undoStack = [];
  host.redoStack = [];
  host.deferred = [];
}

/** Computes storedMarks for RichTextCore. */
export function storedMarks(host: RichTextCoreHost): RichTextMark[] | null {
  return host.current.storedMarks;
}
