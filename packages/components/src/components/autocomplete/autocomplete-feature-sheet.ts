import { getAutocompleteHost } from './autocomplete-host.js';
import { emitBuzz } from './autocomplete-sheet-form.js';
import { html, nothing } from 'lit';
import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';
import { handleSheetPointerDown } from './autocomplete-sheet-swipe.js';

export { handleSheetPointerDown };

/** Applies sheet opened for the autocomplete. */
export function applySheetOpened(h: WarAutocomplete): void {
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
  emitBuzz(getAutocompleteHost(h), 'threshold');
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

registerAutoCompleteFeature('sheet', {
  handleSheetPointerDown,
  applySheetOpened: applySheetOpened,
  applySheetClosed: applySheetClosed,
  setDetent,
  renderSheetHeader,
});

// Names published in 2.0.0.
export { applySheetOpened as sheetOpened, applySheetClosed as sheetClosed };
