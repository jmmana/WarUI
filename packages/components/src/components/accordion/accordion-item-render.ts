import { closestAttribute } from '../../base/locale-watch.js';
import { getAccordionMessage, accordionTemplate } from './accordion-messages.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import {
  isAccordionItemBodyMounted,
  renderAccordionItemBody,
} from './accordion-item-content.js';
import {
  emitAccordionItemEvent,
  getAccordionItemId,
  getAccordionItemState,
  getAccordionItemTestId,
} from './accordion-item-state.js';
import {
  getAccordionItemCustomTrigger,
  handleAccordionItemClick,
  handleAccordionItemHandleKey,
  handleAccordionItemHoverEnter,
  handleAccordionItemHoverLeave,
  handleAccordionItemIndicatorChange,
  handleAccordionItemTransition,
  isAccordionItemEventIgnored,
  syncAccordionItemCustomTrigger,
  syncAccordionItemFooter,
  toggleAccordionItem,
} from './accordion-item-trigger.js';
import type { WarAccordionSlotContext } from './accordion-item-types.js';
import type { WarAccordionItem } from './war-accordion-item.js';

/** Writes a label of one item in the language of its list or page. */
function getItemText(item: WarAccordionItem, key: string): string {
  const list = item.closest('war-accordion-list') as { locale?: string } | null;
  const locale = list?.locale || closestAttribute(item, 'lang') || 'en';
  const { value } = getAccordionMessage(locale, key);
  return accordionTemplate(value as string, { title: item.header });
}

/** Returns the state passed to the custom header and indicator renderers. */
function getAccordionItemContext(
  item: WarAccordionItem,
): WarAccordionSlotContext {
  return {
    expanded: item.expanded,
    disabled: item.disabled,
    itemValue: item.value,
  };
}

/** Returns the data attributes shared by the trigger and the panel. */
function getAccordionItemDataState(item: WarAccordionItem) {
  return {
    'data-state': item.expanded ? 'open' : 'closed',
    'data-disabled': item.disabled ? '' : undefined,
    'data-orientation': item.getAttribute('data-orientation') ?? 'vertical',
  };
}

/** Renders the header icon slot. */
function renderAccordionItemIcon(item: WarAccordionItem) {
  return html`<span
    aria-hidden=${item.iconDecorative === 'false' ? 'false' : 'true'}
    ><slot name="icon"></slot
  ></span>`;
}

/** Renders the selection input at the given side of the header. */
function renderAccordionItemSelectBox(
  item: WarAccordionItem,
  position: 'start' | 'end',
) {
  if (
    item.selectionMode === 'none' ||
    !item.selectable ||
    item.selectionPosition !== position
  )
    return nothing;
  return html`<input
    class="select-box"
    part="select"
    type=${item.selectionMode === 'single' ? 'radio' : 'checkbox'}
    .checked=${item.selected}
    ?disabled=${item.disabled}
    aria-label=${item.selectLabel || getItemText(item, 'selectItem')}
    @click=${(event: Event) => event.stopPropagation()}
    @change=${(event: Event) =>
      item.dispatchEvent(
        new CustomEvent('war-accordion-select', {
          detail: { selected: (event.target as HTMLInputElement).checked },
          bubbles: true,
          composed: true,
        }),
      )}
  />`;
}

/** Renders the drag handle button when reordering is on. */
function renderAccordionItemDragHandle(item: WarAccordionItem) {
  if (!item.dragHandle) return nothing;
  return html`<button
    type="button"
    class="drag-handle"
    part="drag-handle"
    aria-label=${item.handleLabel || getItemText(item, 'reorderItem')}
    aria-pressed=${item.grabbed ? 'true' : 'false'}
    @keydown=${handleAccordionItemHandleKey.bind(null, item)}
  >
    <span aria-hidden="true">${'\u22EE\u22EE'}</span>
  </button>`;
}

/** Renders the expand indicator with its slot. */
function renderAccordionItemIndicator(item: WarAccordionItem) {
  return html`<span class="indicator" aria-hidden="true"
    ><slot name="indicator" @slotchange=${handleAccordionItemIndicatorChange}
      >${item.renderIndicator?.(getAccordionItemContext(item))}</slot
    ></span
  >`;
}

/** Renders the title and subtitle block of the header. */
function renderAccordionItemText(item: WarAccordionItem) {
  return html`<span
    dir=${item.contentDir || nothing}
    class="text ${item.subtitlePosition === 'inline' ? 'inline' : ''}"
  >
    <slot
      name="header"
      @slotchange=${() => syncAccordionItemCustomTrigger(item)}
    >
      <slot name="title"
        >${
          item.renderHeader
            ? item.renderHeader(getAccordionItemContext(item))
            : html`<span class="title">${item.header}</span>`
        }</slot
      >
      <slot name="subtitle"
        >${
          item.subtitle
            ? html`<span class="subtitle">${item.subtitle}</span>`
            : nothing
        }</slot
      >
    </slot>
  </span>`;
}

/** Renders the count, error badge, metadata, badge, icon and indicator. */
function renderAccordionItemEnd(item: WarAccordionItem, indicator: unknown) {
  return html`<span aria-hidden="true">${item.countText}</span>${
      item.errorCount > 0
        ? html`<span
            class="error-badge"
            part="error-badge"
            id="${getAccordionItemId(item)}-errors"
            >${item.errorCount === 1 ? '1 error' : `${item.errorCount} errors`}</span
          >`
        : nothing
    }<slot name="metadata"></slot
    ><slot name="badge"></slot>
    ${item.iconPosition === 'end' ? renderAccordionItemIcon(item) : nothing}
    ${item.indicatorPosition === 'end' ? indicator : nothing}`;
}

/** Renders the trigger button of the header. */
function renderAccordionItemTrigger(
  item: WarAccordionItem,
  parts: { custom?: HTMLElement; zone: boolean; content: unknown },
) {
  const id = getAccordionItemId(item);
  const dataState = getAccordionItemDataState(item);
  return html`<button
    @click=${(event: MouseEvent) => handleAccordionItemClick(item, event)}
    ?hidden=${!!parts.custom}
    type="button"
    part="trigger"
    data-testid=${ifDefined(getAccordionItemTestId(item, 'trigger'))}
    data-state=${dataState['data-state']}
    data-disabled=${ifDefined(dataState['data-disabled'])}
    data-orientation=${dataState['data-orientation']}
    tabindex=${item.headerTabIndex}
    id="${id}-trigger"
    aria-describedby=${[item.countText ? `${id}-count` : '', item.errorCount > 0 ? `${id}-errors` : ''].filter(Boolean).join(' ') || nothing}
    aria-controls="${id}-panel"
    aria-expanded=${item.expanded ? 'true' : 'false'}
    aria-label=${item.getAttribute('aria-label') ?? (item.toggleLabel || (parts.zone ? item.header : '') || nothing)}
    title=${item.headerWrap === 'truncate' || item.headerTextOverflow !== 'wrap' ? item.header : nothing}
    aria-posinset=${item.position || nothing}
    aria-setsize=${item.setSize || nothing}
    aria-busy=${item.pending ? 'true' : nothing}
    aria-disabled=${item.locked || item.readOnly ? 'true' : nothing}
    ?disabled=${item.disabled}
    @dblclick=${(event: MouseEvent) => !isAccordionItemEventIgnored(item, event) && item.trigger === 'dblclick' && toggleAccordionItem(item)}
    @pointerenter=${(event: PointerEvent) => handleAccordionItemHoverEnter(item, event)}
    @pointerleave=${() => handleAccordionItemHoverLeave(item)}
  >
    ${parts.content}
  </button>`;
}

/** Renders the heading with selection boxes, drag handle and trigger. */
function renderAccordionItemHeading(item: WarAccordionItem) {
  const indicator = renderAccordionItemIndicator(item);
  const custom = getAccordionItemCustomTrigger(item);
  const zone = item.triggerZone === 'indicator' || !!custom;
  const text = renderAccordionItemText(item);
  const start = html`${item.indicatorPosition === 'start' ? indicator : nothing}
  ${item.iconPosition === 'start' ? renderAccordionItemIcon(item) : nothing}`;
  const content = zone
    ? indicator
    : html`${start}${text}${renderAccordionItemEnd(item, indicator)}`;
  return html`<div
    class="heading ${zone ? 'zone' : ''}"
    data-testid=${ifDefined(getAccordionItemTestId(item, 'header'))}
    role="heading"
    aria-level=${item.headingLevel}
  >
    ${zone ? html`${text}` : nothing}
    ${renderAccordionItemSelectBox(item, 'start')}
    ${renderAccordionItemDragHandle(item)}
    ${renderAccordionItemTrigger(item, { custom, zone, content })}
    ${renderAccordionItemSelectBox(item, 'end')}
    <slot name="headerActions"></slot>
  </div>`;
}

/** Renders the panel with its body and footer. */
function renderAccordionItemPanel(item: WarAccordionItem) {
  const id = getAccordionItemId(item);
  const custom = getAccordionItemCustomTrigger(item);
  const dataState = getAccordionItemDataState(item);
  const closing = getAccordionItemState(item).closing;
  return html`<div
    class="panel"
    part="panel"
    data-testid=${ifDefined(getAccordionItemTestId(item, 'panel'))}
    data-state=${dataState['data-state']}
    data-disabled=${ifDefined(dataState['data-disabled'])}
    data-orientation=${dataState['data-orientation']}
    role=${item.regionRole ? 'region' : nothing}
    aria-label=${item.regionLabel || nothing}
    id="${id}-panel"
    aria-busy=${item.loader && item.loadState === 'loading' ? 'true' : nothing}
    aria-labelledby=${item.regionLabel ? nothing : custom?.id || `${id}-trigger`}
    hidden=${item.expanded || closing ? nothing : item.hiddenUntilFound && item.keepMounted && typeof document !== 'undefined' && 'onbeforematch' in document.documentElement ? 'until-found' : ''}
    ?inert=${!item.expanded}
    @beforematch=${() => {
      if (!item.hiddenUntilFound || !item.keepMounted || item.disabled) return;
      emitAccordionItemEvent(item, 'accordion-item-find', {
        value: item.value,
      });
    }}
    @transitionrun=${(event: TransitionEvent) => handleAccordionItemTransition(item, event)}
    @transitionend=${(event: TransitionEvent) => handleAccordionItemTransition(item, event)}
  >
    <div class="panel-inner">
      <div class="panel-content" dir=${item.contentDir || nothing}>
        ${isAccordionItemBodyMounted(item) ? renderAccordionItemBody(item) : nothing}
        <div class="footer ${item.showFooterDivider ? 'divider' : ''}">
          <slot name="footer" @slotchange=${() => syncAccordionItemFooter(item)}
            >${item.footer}</slot
          >
        </div>
      </div>
    </div>
  </div>`;
}

/** Renders the item: count text, full title, heading and panel. */
export function renderAccordionItem(item: WarAccordionItem) {
  return html`${unsafeHTML(`<style>:host{--war-accordion-header-lines:${Math.max(1, Math.floor(item.headerMaxLines) || 1)}}</style>`)}
    <span
      id="${getAccordionItemId(item)}-count"
      class="sr-only"
      lang=${item.messageLocales.itemCount || nothing}
      >${item.countText}</span
    >
    <span class="full-title" role="tooltip">${item.header}</span>
    ${renderAccordionItemHeading(item)} ${renderAccordionItemPanel(item)}`;
}
