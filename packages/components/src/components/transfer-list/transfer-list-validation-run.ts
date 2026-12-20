import type { TransferMiddlewareContext } from './transfer-list-api-types.js';
import type { Buckets, TransferValidatorContext } from './transfer-list-data-types.js';
import { handleFire, handleWarn } from './transfer-list-events.js';
import { syncForm } from './transfer-list-form.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getIds, handleBuckets, handleC, handleCount, handleEnsure, handleSnap } from './transfer-list-model.js';
import { handleCommitSelection, handleSel } from './transfer-list-selection.js';
import { handleErrors } from './transfer-list-validation-state.js';
import type { TransferKey } from './transfer-model.js';

/** Executes checkValidity for WarTransferList. */
export function handleCheckValidity(host: TransferListHost): boolean {
  const ok = host.validity.valid;
  if (!ok) host.dispatchEvent(new Event('invalid', { cancelable: true }));
  return ok;
}

/** Executes reportValidity for WarTransferList. */
export function handleReportValidity(host: TransferListHost): boolean {
  const internals = getTransferListInternals(host);
  const ok = host.checkValidity();
  internals.shown = handleErrors(host);
  internals.touched = true;
  host.requestUpdate();
  if (!ok) host.focus();
  return ok;
}

/** Executes validate for WarTransferList. */
export async function handleValidate(host: TransferListHost): Promise<boolean> {
  const internals = getTransferListInternals(host);
  handleEnsure(host);
  handleRunSync(host);
  await handleRunAsync(host, true);
  internals.shown = handleErrors(host);
  syncForm(host);
  host.requestUpdate();
  return host.validity.valid;
}

/** Executes ctx for WarTransferList. */
export function handleCtx(host: TransferListHost): TransferValidatorContext {
  const value = host.getValue();
  return { value, keys: handleSnap(host), count: handleCount(host), name: host.name };
}

/** Executes runSync for WarTransferList. */
export function handleRunSync(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  const ctx = handleCtx(host);
  internals.vErr = [];
  for (const fn of host.validators ?? []) {
    const r = fn(ctx);
    const msg =
      typeof r === 'string' ? r : r && typeof r === 'object' ? r.message : '';
    if (msg)
      internals.vErr.push({
        type: typeof r === 'object' && r?.type ? r.type : 'validator',
        message: msg,
      });
  }
}

/** Executes runAsync for WarTransferList. */
export function handleRunAsync(host: TransferListHost, immediate: boolean): Promise<void> {
  const internals = getTransferListInternals(host);
  const fns = host.asyncValidators ?? [];
  clearTimeout(internals.aTimer);
  if (!fns.length) {
    internals.aPending = false;
    internals.aErr = [];
    return Promise.resolve();
  }
  const seq = ++internals.aSeq;
  internals.aPending = true;
  return new Promise<void>((resolve) => {
    const run = (): void => {
      const ctx = handleCtx(host);
      void Promise.all(
        fns.map((f) => Promise.resolve(f(ctx)).catch(() => undefined)),
      ).then((rs) => {
        if (seq === internals.aSeq) {
          internals.aErr = rs.flatMap((r) => {
            const msg =
              typeof r === 'string'
                ? r
                : r && typeof r === 'object'
                  ? r.message
                  : '';
            return msg
              ? [
                  {
                    type: typeof r === 'object' && r?.type ? r.type : 'async',
                    message: msg,
                  },
                ]
              : [];
          });
          internals.aPending = false;
          internals.shown = handleErrors(host);
          handleNotifyValidation(host);
          host.requestUpdate();
        }
        resolve();
      });
    };
    if (immediate || !host.asyncDebounce) run();
    else internals.aTimer = setTimeout(run, host.asyncDebounce);
  });
}

/** Executes notifyValidation for WarTransferList. */
export function handleNotifyValidation(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  const sig = `${host.validationState}|${handleErrors(host)
    .map((e) => e.message)
    .join('|')}`;
  if (sig === internals.vState) return;
  internals.vState = sig;
  const errors = handleErrors(host);
  handleFire(host, 'validationchange', 'onValidationChange', {
    state: host.validationState,
    valid: host.validity.valid,
    errors,
  });
}

/** Executes refreshShown for WarTransferList. */
export function syncRefreshShown(host: TransferListHost, trigger: 'change' | 'blur' | 'submit'): void {
  const internals = getTransferListInternals(host);
  const on = host.validateOn;
  if (
    trigger === 'submit' ||
    (trigger === 'blur' && on !== 'submit' && on !== 'manual') ||
    (trigger === 'change' && on === 'change')
  )
    internals.shown = handleErrors(host);
}

/** Executes refresh for WarTransferList. */
export async function syncRefresh(host: TransferListHost, o: { preserveSelection?: boolean; preserveScroll?: boolean; reload?: boolean; } = {},): Promise<void> {
  const internals = getTransferListInternals(host);
  internals.rev++;
  internals.stale = true;
  handleEnsure(host);
  const b = handleBuckets(host);
  const known = internals.byCanon;
  if (host.value === undefined && !host.controlled) {
    const next: Buckets = {};
    for (const id of getIds(host))
      next[id] = (b[id] ?? []).filter((k) => known.has(handleC(host, k)));
    internals.uncontrolled = next;
  }
  const sel = handleSel(host);
  for (const side of ['source', ...getIds(host)]) {
    const keep =
      o.preserveSelection === false
        ? []
        : (sel[side] ?? []).filter((k) => known.has(handleC(host, k)));
    handleCommitSelection(host, side, keep, 'refresh');
  }
  if (o.preserveScroll === false) internals.scrollTop.clear();
  if (o.reload && host.dataSource) await host.reload();
  host.requestUpdate();
  await host.updateComplete;
  if (o.preserveScroll === false)
    for (const ul of host.renderRoot.querySelectorAll<HTMLElement>('.list'))
      ul.scrollTop = 0;
  handleFire(host, 'refresh', '__none', { reload: Boolean(o.reload) });
}

/** Executes runMw for WarTransferList. */
export async function handleRunMw(host: TransferListHost, stage: string, items: TransferKey[], from: string, to: string, meta: Record<string, unknown>,): Promise<{ aborted?: string; items: TransferKey[] }> {
  const internals = getTransferListInternals(host);
  const known = new Set(items.map((k) => handleC(host, k)));
  const ctx: TransferMiddlewareContext = {
    items: [...items],
    from,
    to,
    meta,
    next: () => undefined,
    abort: (reason = 'aborted') => {
      ctx.aborted = reason;
    },
  };
  for (const fn of internals.mw[stage] ?? []) {
    let advanced = false;
    ctx.next = () => {
      advanced = true;
    };
    const timeout = host.transferTimeout;
    const run = Promise.resolve(fn(ctx));
    if (timeout > 0) {
      const hit = await Promise.race([
        run.then(() => 'ok'),
        new Promise<string>((r) => setTimeout(() => r('timeout'), timeout)),
      ]);
      if (hit === 'timeout') return { aborted: 'timeout', items };
    } else await run;
    if (ctx.aborted !== undefined) return { aborted: ctx.aborted, items };
    if (!advanced)
      handleWarn(host, 'WTL-W004', `the ${stage} middleware did not call next()`);
  }
  return { items: ctx.items.filter((k) => known.has(handleC(host, k))) };
}
