import { getNormalizedStops } from './slider-option-getters.js';
import { getEffectiveType } from './slider-locale-props.js';
import { parseLocaleNumber } from './slider-model.js';
import type { WarSliderSyncErrorDetail } from './slider-event-types.js';
import type { SliderHost } from './slider-host.js';

/** Executes resolveLinkedTarget for the slider. */
export function resolveLinkedTarget(host: SliderHost): HTMLElement | null {
  if (!host.syncWith) return null;
  if (host.syncWith instanceof HTMLElement) return host.syncWith;
  if (typeof host.syncWith === 'string') {
    const selector = host.syncWith.trim();
    if (!selector) return null;
    const root = host.getRootNode();
    const scope: Document | ShadowRoot =
      root instanceof ShadowRoot ? root : host.ownerDocument;
    if (!selector.startsWith('#') && !selector.startsWith('.')) {
      const byId =
        'getElementById' in scope
          ? scope.getElementById(selector)
          : host.ownerDocument.getElementById(selector);
      if (byId) return byId;
    }
    try {
      return scope.querySelector<HTMLElement>(selector);
    } catch {
      return null;
    }
  }
  return null;
}

/** Executes attachLinkedElement for the slider. */
export function syncAttachLinkedElement(host: SliderHost): void {
  const next = resolveLinkedTarget(host);
  if (next === host.linkedEl) {
    syncToLinked(host);
    return;
  }
  closeLinkedElement(host);
  host.linkedEl = next;
  if (host.linkedEl) {
    host.linkedEl.addEventListener('input', host.handleLinkedInput);
    host.linkedEl.addEventListener('change', host.handleLinkedChange);
    syncToLinked(host);
  }
}

/** Executes detachLinkedElement for the slider. */
export function closeLinkedElement(host: SliderHost): void {
  if (!host.linkedEl) return;
  host.linkedEl.removeEventListener('input', host.handleLinkedInput);
  host.linkedEl.removeEventListener('change', host.handleLinkedChange);
  host.linkedEl = null;
}

/** Executes syncToLinked for the slider. */
export function syncToLinked(host: SliderHost): void {
  if (!host.linkedEl || host.isSyncing) return;
  host.isSyncing = true;
  try {
    if (host.linkedEl instanceof HTMLInputElement) {
      const nextText =
        host.linkedEl.type === 'number'
          ? String(host.internalRaw)
          : host.getFormattedValue(false);
      if (host.linkedEl.value !== nextText) {
        host.linkedEl.value = nextText;
      }
      host.linkedEl.removeAttribute('aria-invalid');
    } else {
      const nextText = host.getFormattedValue(false);
      if (host.linkedEl.textContent !== nextText) {
        host.linkedEl.textContent = nextText;
      }
    }
  } finally {
    host.isSyncing = false;
  }
}

/** Handles onLinkedInput event on the slider host. */
export function handleLinkedInput(host: SliderHost, event: Event): void {
  handleLinkedEvent(host, event, false);
}

/** Handles onLinkedChange event on the slider host. */
export function handleLinkedChange(host: SliderHost, event: Event): void {
  handleLinkedEvent(host, event, true);
}

/** Executes handleLinkedEvent for the slider. */
export function handleLinkedEvent(host: SliderHost, event: Event, commit: boolean): void {
  if (host.isSyncing || host.disabled || host.readOnly) return;
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  const rawText = target.value;

  const parsed =
    getEffectiveType(host) === 'number' && getNormalizedStops(host).length === 0
      ? parseLocaleNumber(rawText, host.resolvedLocale)
      : (host.parseExternalInput(rawText)?.raw ?? null);

  if (parsed === null) {
    target.setAttribute('aria-invalid', 'true');
    host.dispatchEvent(
      new CustomEvent<WarSliderSyncErrorDetail>('war-slider-sync-error', {
        detail: {
          rawInput: rawText,
          message: host.getMessage('sliderInvalidInput'),
        },
        bubbles: true,
        composed: true,
      }),
    );
    return;
  }

  target.removeAttribute('aria-invalid');
  host.isSyncing = true;
  try {
    host.applyRawChange(parsed, {
      programmatic: false,
      source: 'sync',
      cause: 'sync',
      emitInput: true,
      emitChange: commit,
    });
  } finally {
    host.isSyncing = false;
  }
  if (commit) {
    syncToLinked(host);
  }
}
