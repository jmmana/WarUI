import { html, nothing } from 'lit';
import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { AUTOCOMPLETE_SHEET_STYLES } from './autocomplete-feature-sheet-styles.js';

/** Adds the sheet styles to the shadow root, once. */
function applySheetStyles(h: WarAutocomplete): void {
  const root = h.shadowRoot;
  if (!root) return;
  const sheet = AUTOCOMPLETE_SHEET_STYLES.styleSheet;
  if (sheet && root.adoptedStyleSheets.length) {
    if (!root.adoptedStyleSheets.includes(sheet))
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  } else if (!root.querySelector('style[data-sheet]')) {
    const style = document.createElement('style');
    style.dataset['sheet'] = '';
    style.textContent = AUTOCOMPLETE_SHEET_STYLES.cssText;
    root.append(style);
  }
}

/** Applies sheet opened for the autocomplete. */
export function applySheetOpened(h: WarAutocomplete): void {
  // Also here: a subclass with its own template never renders the sheet header.
  applySheetStyles(h);
  h['isSheetOpen'] = true;
  h['sheetReturnFocus'] = h['input'] ?? null;
  if (h.sheetDetents?.length)
    setDetent(h, Math.min(h.initialDetent, h.sheetDetents.length - 1));
  if (h.lockBodyScroll) {
    h['bodyOverflow'] = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  if (h.closeOnHistoryBack && typeof history !== 'undefined') {
    history.pushState({ warAutocompleteSheet: true }, '');
    h['popHandler'] = () => {
      h['popHandler'] = undefined;
      h.closeSheet('back');
    };
    window.addEventListener('popstate', h['popHandler'], { once: true });
  }
  if (h.sheetAutoFocus) h['input']?.focus();
  h['emit']('sheet-opened', { presentation: h['presentation'] });
}

/** Applies sheet closed for the autocomplete. */
export function applySheetClosed(h: WarAutocomplete): void {
  if (!h['isSheetOpen']) return;
  h['isSheetOpen'] = false;
  if (h.lockBodyScroll) document.body.style.overflow = h['bodyOverflow'];
  if (h['popHandler']) {
    window.removeEventListener('popstate', h['popHandler']);
    h['popHandler'] = undefined;
    if (h['closeReason'] !== 'back' && typeof history !== 'undefined')
      history.back();
  }
  const list = h.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
  list?.style.removeProperty('transform');
  h['emit']('sheet-closed', { reason: h['closeReason'] });
  h['emitBuzz']('threshold');
  if (h.sheetRestoreFocus && h['closeReason'] !== 'outside')
    (h['sheetReturnFocus'] as HTMLElement | null)?.focus?.();
  h['closeReason'] = 'programmatic';
}

export function setDetent(h: WarAutocomplete, index: number): void {
  const d = h.sheetDetents;
  if (!d?.length) return;
  const at = Math.max(0, Math.min(index, d.length - 1));
  h['detentIndex'] = at;
  h.style.setProperty('--war-sheet-height', `${d[at]! * 100}dvh`);
  h['emit']('detent-change', { index: at, height: d[at] });
}

/** Renders the drag handle and title bar of the open sheet. */
export function renderSheetHeader(h: WarAutocomplete): unknown {
  if (!h.inSheetMode || !h['open']) return nothing;
  applySheetStyles(h);
  const detents = h.sheetDetents;
  return html`${
      h.swipeToDismiss || detents?.length
        ? html`<div
            part="sheet-handle"
            aria-hidden="true"
            @click=${() => {
              if (detents?.length)
                setDetent(h, (h['detentIndex'] + 1) % detents.length);
            }}
          ></div>`
        : nothing
    }
    <div part="sheet-header" role="presentation">
      ${h.sheetTitle ? html`<span part="sheet-title">${h.sheetTitle}</span>` : nothing}
      ${
        h.multiple && h.sheetDoneLabel
          ? html`<button
              part="sheet-done"
              type="button"
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => h.closeSheet('done')}
            >
              ${h.sheetDoneLabel}
            </button>`
          : nothing
      }
      ${
        h.showSheetCloseButton
          ? html`<button
              part="sheet-close"
              type="button"
              aria-label=${h.sheetCloseLabel}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => h.closeSheet('close-button')}
            >
              ×
            </button>`
          : nothing
      }
    </div>`;
}

/** Handles the pointer press that may start a swipe to dismiss the sheet. */
export function handleSheetPointerDown(host: AutocompleteHost, event: PointerEvent): void {
  if (!host.swipeToDismiss || !host.inSheetMode) return;
  const target = event.target as Element;
  const zone = target.closest('[part=sheet-header]')
    ? 'header'
    : target.closest('[part=sheet-handle]')
      ? 'handle'
      : 'content';
  const list = event.currentTarget as HTMLElement;
  const ok =
    zone !== 'content' ||
    (host.swipeHandle === 'sheet' &&
      host.swipeFromContent === 'whenScrolledToTop' &&
      list.scrollTop === 0);
  if (!ok) return;
  if (zone === 'header' && host.swipeHandle === 'handle') return;
  host.swipe = { y: event.clientY, t: event.timeStamp, dy: 0 };
  host.emit('swipe-start', { zone });
  const move = (e: PointerEvent): void => {
    if (!host.swipe) return;
    host.swipe.dy = Math.max(0, e.clientY - host.swipe.y);
    list.style.transform = `translateY(${host.swipe.dy}px)`;
  };
  const up = (e: PointerEvent): void => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    const sw = host.swipe;
    host.swipe = undefined;
    if (!sw) return;
    const velocity = sw.dy / Math.max(1, e.timeStamp - sw.t);
    const dismiss =
      sw.dy >= host.swipeDismissThreshold ||
      velocity >= host.swipeVelocityThreshold;
    host.emit('swipe-end', { distance: sw.dy, velocity, dismissed: dismiss });
    list.style.removeProperty('transform');
    if (dismiss) host.closeSheet('swipe');
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

registerAutoCompleteFeature('sheet', {
  handleSheetPointerDown,
  applySheetOpened: applySheetOpened,
  applySheetClosed: applySheetClosed,
  setDetent,
  renderSheetHeader,
});
