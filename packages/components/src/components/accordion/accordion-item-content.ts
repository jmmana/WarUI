import { html, nothing } from 'lit';
import { sanitizeHtml } from './sanitize.js';
import {
  emitAccordionItemEvent,
  getAccordionItemLoadFields,
  getAccordionItemState,
} from './accordion-item-state.js';
import type { WarAccordionItem } from './war-accordion-item.js';

/** Loads the panel text and tracks its state. */
export async function loadAccordionItemContent(
  item: WarAccordionItem,
): Promise<void> {
  if (!item.loader) return;
  const state = getAccordionItemState(item);
  const fields = getAccordionItemLoadFields(item);
  state.controller?.abort();
  const controller = (state.controller = new AbortController());
  item.loadState = 'loading';
  fields.spinnerVisible = item.loadingDelay <= 0;
  if (!fields.spinnerVisible)
    setTimeout(() => {
      if (state.controller === controller) fields.spinnerVisible = true;
    }, item.loadingDelay);
  try {
    const text = await item.loader(controller.signal);
    if (controller.signal.aborted) return;
    fields.loaded = text;
    item.loadState = 'ready';
    emitAccordionItemEvent(item, 'content-load', { value: item.value });
  } catch (error) {
    if (controller.signal.aborted) return;
    item.loadState = 'error';
    emitAccordionItemEvent(item, 'content-error', {
      value: item.value,
      error,
    });
  }
}

/** Tells whether the panel content is rendered now. */
export function isAccordionItemBodyMounted(item: WarAccordionItem): boolean {
  const state = getAccordionItemState(item);
  return (
    (item.hiddenUntilFound && item.keepMounted) ||
    state.prepared ||
    state.closing ||
    item.mount === 'eager' ||
    item.expanded ||
    (item.mount === 'lazy' && state.opened)
  );
}

/** Renders the loading spinner, the error with retry, or the loaded text. */
function renderLoadState(item: WarAccordionItem) {
  const fields = getAccordionItemLoadFields(item);
  if (item.loadState === 'loading')
    return fields.spinnerVisible
      ? html`<div class="spinner" part="spinner" role="status">
          <span class="ring" aria-hidden="true"></span
          ><span class="sr-only" lang=${item.messageLocales.loading || nothing}
            >${item.messages.loading}</span
          >
        </div>`
      : nothing;
  if (item.loadState === 'error')
    return html`<div class="error" part="error" role="alert">
      <span lang=${item.messageLocales.error || nothing}
        >${item.messages.error}</span
      >
      <button type="button" part="retry" @click=${() => item.retry()}>
        <span lang=${item.messageLocales.retry || nothing}
          >${item.messages.retry}</span
        >
      </button>
      <slot name="headerActions"></slot>
    </div>`;
  return html`<div part="content">${fields.loaded}</div>`;
}

/** Renders the panel body from the loader, renderer, template, HTML or slot. */
export function renderAccordionItemBody(item: WarAccordionItem) {
  const state = getAccordionItemState(item);
  if (
    item.loader &&
    (item.loadState === 'loading' ||
      item.loadState === 'error' ||
      item.loadState === 'ready')
  )
    return renderLoadState(item);
  if (item.renderContent) return item.renderContent(item);
  if (item.template) {
    if (state.cloned?.source !== item.template)
      state.cloned = {
        source: item.template,
        node: item.template.content.cloneNode(true),
      };
    return state.cloned.node;
  }
  if (item.contentHtml) {
    if (state.sanitized?.source !== item.contentHtml)
      state.sanitized = {
        source: item.contentHtml,
        node: sanitizeHtml(item.contentHtml),
      };
    return state.sanitized.node;
  }
  return html`<slot name="panel">${item.content}</slot>`;
}
