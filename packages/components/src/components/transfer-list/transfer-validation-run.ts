import { html, nothing } from 'lit';
import { type WarTransferListTemplateResult } from './transfer-types.js';
import { emitTransferEvent } from './transfer-events.js';
import { getValidationErrors, getValidatorContext } from './transfer-validation.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Computes sync validation. */
export function computeSyncValidation(host: WarTransferListHost): void {
    const ctx = getValidatorContext(host);
    host.vErr = [];
    for (const fn of host.validators ?? []) {
      const r = fn(ctx);
      const msg =
        typeof r === 'string' ? r : r && typeof r === 'object' ? r.message : '';
      if (msg)
        host.vErr.push({
          type: typeof r === 'object' && r?.type ? r.type : 'validator',
          message: msg,
        });
    }
  }

/** Computes async validation. */
export function computeAsyncValidation(host: WarTransferListHost, immediate: boolean): Promise<void> {
    const fns = host.asyncValidators ?? [];
    clearTimeout(host.aTimer);
    if (!fns.length) {
      host.isAsyncPending = false;
      host.aErr = [];
      return Promise.resolve();
    }
    const seq = ++host.aSeq;
    host.isAsyncPending = true;
    return new Promise<void>((resolve) => {
      const run = (): void => {
        const ctx = getValidatorContext(host);
        void Promise.all(
          fns.map((f) => Promise.resolve(f(ctx)).catch(() => undefined)),
        ).then((rs) => {
          if (seq === host.aSeq) {
            host.aErr = rs.flatMap((r) => {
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
            host.isAsyncPending = false;
            host.shown = getValidationErrors(host);
            emitValidation(host);
            host.requestUpdate();
          }
          resolve();
        });
      };
      if (immediate || !host.asyncDebounce) run();
      else host.aTimer = setTimeout(run, host.asyncDebounce);
    });
  }

/** Emits validation. */
export function emitValidation(host: WarTransferListHost): void {
    const sig = `${host.validationState}|${getValidationErrors(host)
      .map((e) => e.message)
      .join('|')}`;
    if (sig === host.vState) return;
    host.vState = sig;
    const errors = getValidationErrors(host);
    emitTransferEvent(host, 'validationchange', 'onValidationChange', {
      state: host.validationState,
      valid: host.validity.valid,
      errors,
    });
  }

/** Syncs shown errors. */
export function syncShownErrors(host: WarTransferListHost, trigger: 'change' | 'blur' | 'submit'): void {
    const on = host.validateOn;
    if (
      trigger === 'submit' ||
      (trigger === 'blur' && on !== 'submit' && on !== 'manual') ||
      (trigger === 'change' && on === 'change')
    )
      host.shown = getValidationErrors(host);
  }

/** Gets visible errors. */
export function getVisibleErrors(host: WarTransferListHost): Array<{ type: string; message: string }> {
    if (!host.showErrors || !host.shown?.length) return [];
    const when = host.showErrorsWhen;
    const ok =
      when === 'always' ||
      (when === 'dirty' && host.dirty) ||
      (when === 'submitted' && host.isSubmittedInternal) ||
      (when === 'touched' && (host.isTouchedInternal || host.isSubmittedInternal));
    return ok ? host.shown : [];
  }

/** Renders errors. */
export function renderErrors(host: WarTransferListHost, place: string): WarTransferListTemplateResult | typeof nothing {
    const errs = getVisibleErrors(host);
    if (!errs.length || host.errorPlacement !== place) return nothing;
    return html`<div
      class="error"
      part="error"
      role="alert"
      data-placement=${place}
    >
      ${errs.map((e) =>
        host.errorTemplate
          ? host.errorTemplate(e)
          : html`<span class="error-text" data-type=${e.type}
              >${e.message}</span
            >`,
      )}
    </div>`;
  }
