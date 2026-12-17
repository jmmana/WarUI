import { devWarn } from '../../base/dev-warn.js';
import { docEquals, normalizeDoc, textContent, type RichTextAttrIssue } from './rte-doc.js';
import { RichTextMapping, RichTextTransaction, applyTransaction, createState, mapSelection, mergeRanges, selEquals, type RichTextOrigin, type RichTextState } from './rte-state.js';
import type { RichTextRejection, RichTextChangeEvent, RichTextTransactionFilter, RichTextAppendTransaction } from './rte-engine-types.js';
import { diffStep } from './rte-engine-constants.js';
import type { RichTextCoreHost } from './rte-engine-host.js';
import type { RichTextCore } from './rte-engine.js';

/** Executes dispatch for RichTextCore. */
export function dispatch(host: RichTextCoreHost, tr: RichTextTransaction, origin?: RichTextOrigin): boolean {
  if (host.destroyed) return false;
  const o = origin ?? tr.getMeta<string>('origin') ?? 'api';
  return host.commit(tr, o);
}

/** Executes reject for RichTextCore. */
export function reject(host: RichTextCoreHost, tr: RichTextTransaction, reason: string, origin: RichTextOrigin,): false {
  host.emit('rejected', {
    reason,
    origin,
    transaction: tr,
  } satisfies RichTextRejection);
  return false;
}

/** Checks disabled, readOnly, composition deferral, maxLength, and filterTransaction rules before committing. */
function validateCommit(host: RichTextCoreHost, tr: RichTextTransaction, origin: RichTextOrigin, changes: boolean): boolean | 'defer' {
    const opts = host.options;
    if (changes) {
      if (opts.disabled) return host.reject(tr, 'disabled', origin);
      if (opts.readOnly || opts.editable === false) {
        const apiOk =
          opts.allowApiChangesWhenReadOnly &&
          (origin === 'api' || origin === 'external');
        if (
          origin === 'user' ||
          origin === 'paste' ||
          origin === 'drop' ||
          (!apiOk && origin !== 'external')
        )
          return host.reject(tr, 'readonly', origin);
      }
      if (
        host.composing &&
        host.options.deferDuringComposition !== false &&
        (origin === 'external' || origin === 'api')
      ) {
        host.deferred.push(() => void host.commit(tr, origin));
        return 'defer';
      }
      if (opts.maxLength !== undefined && origin !== 'external') {
        const len = textContent(tr.doc).length;
        if (len > opts.maxLength && len > host.textLength)
          return host.reject(tr, 'maxLength', origin);
      }
      const filters = ([] as RichTextTransactionFilter[]).concat(
        opts.filterTransaction ?? [],
      );
      for (const f of filters) {
        const r = f(tr, host.current);
        if (r !== true)
          return host.reject(
            tr,
            typeof r === 'string' ? r : 'filtered',
            origin,
          );
      }
    }
  return true;
}

/** Normalizes a changing transaction and runs appendTransaction hooks up to the iteration cap. */
function runAppendTransactions(host: RichTextCoreHost, tr: RichTextTransaction, oldState: RichTextState, applied: RichTextTransaction[]): void {
    host.normalizeTransaction(tr);
    let next = createState(host.schema, tr.doc, undefined);
    const appenders = ([] as RichTextAppendTransaction[]).concat(
      host.options.appendTransaction ?? [],
    );
    const cap = host.options.appendIterationCap ?? 20;
    if (appenders.length) {
      let rounds = 0;
      for (let again = true; again;) {
        again = false;
        for (const fn of appenders) {
          const extra = fn(applied, oldState, next);
          if (extra && extra.docChanged) {
            if (++rounds > cap) {
              devWarn(
                'war-rich-text-editor',
                `appendTransaction did not settle after ${cap} iterations; stopping.`,
              );
              host.emit('error', { code: 'appendTransactionLoop', cap });
              again = false;
              break;
            }
            for (const s of extra.steps) tr.step(s);
            host.normalizeTransaction(tr);
            next = createState(host.schema, tr.doc, undefined);
            applied.push(extra);
            again = true;
          }
        }
      }
    }
}

/** Executes commit for RichTextCore. */
export function commit(host: RichTextCoreHost, tr: RichTextTransaction, origin: RichTextOrigin, flags: { skipChecks?: boolean } = {},): boolean {
  if (tr.before !== host.current && !flags.skipChecks) {
    // A transaction built on an older state: replay its steps on the current one.
    const replay = host.current.tr;
    for (const s of tr.steps) replay.step(s);
    if (tr.selection) replay.selection = tr.selection;
    for (const [k, v] of tr.meta) replay.meta.set(k, v);
    tr = replay;
  }
  if (tr.failed) return host.reject(tr, `step: ${tr.failed}`, origin);
  const changes = tr.docChanged;
  if (!flags.skipChecks) {
    const verdict = validateCommit(host, tr, origin, changes);
    if (verdict === 'defer') return true;
    if (!verdict) return false;
  }
  const oldState = host.current;
  const stepStart = 0;
  const applied: RichTextTransaction[] = [tr];
  if (changes && !flags.skipChecks) runAppendTransactions(host, tr, oldState, applied);
  if (tr.selection) {
    const base = tr.mapping.length;
    void base;
  }
  const before = oldState.selection;
  const next = applyTransaction(oldState, tr);
  if (
    changes &&
    origin !== 'remote' &&
    origin !== 'history' &&
    !flags.skipChecks
  )
    host.unconfirmed.push(...tr.steps);
  const merged = tr.getMeta<boolean>('addToHistory') !== false && changes;
  host.current = next;
  if (changes) {
    for (const p of host.tracked) p.update(tr.mapping);
    if (merged && !flags.skipChecks)
      host.record(tr, before, next.selection, stepStart);
    else if (!merged && !flags.skipChecks) host.rebase(tr.mapping);
  }
  host.finish(tr, oldState, origin, changes, applied);
  return true;
}

/** Executes normalizeTransaction for RichTextCore. */
export function normalizeTransaction(host: RichTextCoreHost, tr: RichTextTransaction): void {
  const base = tr.mapping.length;
  const selection = tr.selection;
  for (let round = 0; round < 12; round++) {
    let touched = false;
    const { doc, report } = normalizeDoc(host.schema, tr.doc, {
      attrPolicy: host.options.attrPolicy ?? 'coerce',
      onAttrIssue: (i: RichTextAttrIssue) => host.emit('attributeError', i),
    });
    if (report.changed) {
      const step = diffStep(tr.doc, doc);
      if (step) {
        tr.step(step);
        host.emit('normalize', { report, origin: 'transaction' });
        touched = true;
      }
    }
    const ns = [...(host.options.normalizers ?? [])].sort(
      (a, b) => (a.priority ?? 0) - (b.priority ?? 0),
    );
    for (const n of ns) {
      const st = host.normalizerState.get(n.name) ?? {
        hits: 0,
        disabled: false,
      };
      host.normalizerState.set(n.name, st);
      if (st.disabled) continue;
      const out = n.normalize(tr.doc, host.schema);
      if (out && !docEquals(out, tr.doc)) {
        const step = diffStep(tr.doc, out);
        if (step) {
          tr.step(step);
          st.hits++;
          touched = true;
          break;
        }
      }
    }
    if (!touched) break;
    if (round === 11) {
      for (const n of ns) {
        const st = host.normalizerState.get(n.name);
        if (st && st.hits > 0 && !st.disabled) st.disabled = true;
      }
      host.emit('error', { code: 'normalizerLoop' });
    }
  }
  if (selection && tr.mapping.length > base)
    tr.selection = mapSelection(selection, tr.mapping.slice(base));
}

/** Executes finish for RichTextCore. */
export function finish(host: RichTextCoreHost, tr: RichTextTransaction, oldState: RichTextState, origin: RichTextOrigin, changes: boolean, applied: RichTextTransaction[],): void {
  host.emit('transaction', {
    transaction: tr,
    state: host.current,
    oldState,
    origin,
  });
  if (changes) {
    const event: RichTextChangeEvent = {
      value: host.current.doc,
      origin,
      docChanged: true,
      changedRanges: tr.changedRanges(),
      steps: tr.steps.map((s) => s.toJSON()),
    };
    if (origin !== 'external') host.queueChange(event, tr.mapping);
  }
  const { selection } = host.current;
  if (!selEquals(selection, oldState.selection) || changes)
    host.emit('selection', { selection, origin, docChanged: changes });
  void applied;
}

/** Executes queueChange for RichTextCore. */
export function queueChange(host: RichTextCoreHost, event: RichTextChangeEvent, mapping: RichTextMapping,): void {
  const wait = host.options.changeDebounce ?? 0;
  if (!wait) return host.emit('change', event);
  if (host.pendingChange && host.options.coalesce !== false) {
    const prev = host.pendingChange;
    const moved = prev.changedRanges.map((r) => ({
      from: mapping.map(r.from, -1),
      to: mapping.map(r.to, 1),
    }));
    host.pendingChange = {
      ...event,
      changedRanges: mergeRanges([...moved, ...event.changedRanges]),
      steps: [...prev.steps, ...event.steps],
    };
  } else host.pendingChange = event;
  clearTimeout(host.changeTimer);
  host.changeTimer = setTimeout(() => host.flushChanges(), wait);
}

/** Executes flushChanges for RichTextCore. */
export function flushChanges(host: RichTextCoreHost): void {
  clearTimeout(host.changeTimer);
  const e = host.pendingChange;
  host.pendingChange = null;
  if (e) host.emit('change', { ...e, value: host.current.doc });
}
