import { devWarn } from '../../base/dev-warn.js';
import {
  emitAccordionItemEvent,
  getAccordionItemId,
  getAccordionItemState,
} from './accordion-item-state.js';
import type { WarAccordionItem } from './war-accordion-item.js';

const CUSTOM_TRIGGER_SELECTOR =
  '[warAccordionTrigger], [war-accordion-trigger], [data-war-accordion-trigger]';

/** Returns the custom trigger element when the trigger zone is custom. */
export function getAccordionItemCustomTrigger(
  item: WarAccordionItem,
): HTMLElement | undefined {
  if (item.triggerZone !== 'custom') return undefined;
  return (
    item.triggerElement ??
    item.querySelector<HTMLElement>(CUSTOM_TRIGGER_SELECTOR) ??
    undefined
  );
}

/** Tells whether the event came from an element that must not toggle. */
export function isAccordionItemEventIgnored(
  item: WarAccordionItem,
  event: Event,
): boolean {
  for (const node of event.composedPath()) {
    if (!(node instanceof Element)) continue;
    if (node === item || node.classList.contains('heading')) break;
    if (
      node.hasAttribute('data-war-accordion-ignore') ||
      node.getAttribute('slot') === 'headerActions'
    )
      return true;
    if (item.toggleIgnoreSelector) {
      try {
        if (node.matches(item.toggleIgnoreSelector)) return true;
      } catch {
        devWarn('war-accordion-item', 'Invalid toggleIgnoreSelector.');
      }
    }
    if (
      node !== getAccordionItemCustomTrigger(item) &&
      node.matches(
        'input, textarea, select, [contenteditable], button:not([part="trigger"]), a[href]',
      )
    )
      return true;
  }
  return false;
}

/** Toggles the item unless it is disabled, locked or read-only. */
export function toggleAccordionItem(item: WarAccordionItem): void {
  if (item.disabled || item.locked || item.readOnly) return;
  const unhandled = item.dispatchEvent(
    new CustomEvent('war-accordion-item-toggle', {
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  // A parent accordion cancels the event and decides the state itself.
  if (unhandled) item.expanded = !item.expanded;
}

/** Toggles the item from Enter or Space on a custom non-button trigger. */
export function handleAccordionItemCustomKey(
  item: WarAccordionItem,
  event: KeyboardEvent,
): void {
  const trigger = getAccordionItemCustomTrigger(item);
  if (
    event.isComposing ||
    isAccordionItemEventIgnored(item, event) ||
    !trigger ||
    !event.composedPath().includes(trigger)
  )
    return;
  if (
    !(trigger instanceof HTMLButtonElement) &&
    (event.key === 'Enter' || event.key === ' ')
  ) {
    event.preventDefault();
    toggleAccordionItem(item);
  }
}

/** Writes the ARIA state onto the custom trigger and warns about misuse. */
export function syncAccordionItemCustomTrigger(item: WarAccordionItem): void {
  if (item.triggerZone !== 'custom') return;
  const matches = item.querySelectorAll(CUSTOM_TRIGGER_SELECTOR);
  const trigger = getAccordionItemCustomTrigger(item);
  if (!trigger) {
    devWarn('war-accordion-item', 'Custom trigger missing; using header.');
    return;
  }
  if (matches.length > 1)
    devWarn('war-accordion-item', 'Multiple custom triggers; using the first.');
  if (!(trigger instanceof HTMLButtonElement)) {
    trigger.setAttribute('role', 'button');
    trigger.tabIndex = 0;
    devWarn(
      'war-accordion-item',
      'Use a native button for the custom trigger.',
    );
  }
  const id = getAccordionItemId(item);
  trigger.id ||= `${id}-custom`;
  trigger.setAttribute('aria-expanded', String(item.expanded));
  trigger.setAttribute('aria-controls', `${id}-panel`);
  trigger.setAttribute(
    'aria-disabled',
    String(item.disabled || item.locked || item.readOnly),
  );
}

/** Toggles the item from a click once per event. */
export function handleAccordionItemClick(
  item: WarAccordionItem,
  event: MouseEvent,
): void {
  const handled = getAccordionItemState(item).handledClicks;
  if (handled.has(event)) return;
  handled.add(event);
  if (isAccordionItemEventIgnored(item, event)) return;
  const custom = getAccordionItemCustomTrigger(item);
  if (custom && !event.composedPath().includes(custom)) return;
  // A double-click trigger still toggles from the keyboard (detail is 0).
  if (item.trigger === 'dblclick' && event.detail > 0) return;
  toggleAccordionItem(item);
}

/** Opens the item after the hover delay when the trigger is hover. */
export function handleAccordionItemHoverEnter(
  item: WarAccordionItem,
  event: PointerEvent,
): void {
  if (item.trigger !== 'hover' || event.pointerType !== 'mouse') return;
  const state = getAccordionItemState(item);
  window.clearTimeout(state.hoverTimer);
  state.hoverTimer = window.setTimeout(() => {
    if (!item.expanded) toggleAccordionItem(item);
  }, item.hoverDelay);
}

/** Cancels the pending hover open. */
export function handleAccordionItemHoverLeave(item: WarAccordionItem): void {
  window.clearTimeout(getAccordionItemState(item).hoverTimer);
}

/** Forwards reorder keys of the drag handle to the accordion. */
export function handleAccordionItemHandleKey(
  item: WarAccordionItem,
  event: KeyboardEvent,
): void {
  if (
    ![' ', 'Enter', 'Escape', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(
      event.key,
    )
  )
    return;
  event.preventDefault();
  event.stopPropagation();
  item.dispatchEvent(
    new CustomEvent('war-accordion-handle-key', {
      detail: { key: event.key },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Toggles the custom class of the indicator when it has slotted content. */
export function handleAccordionItemIndicatorChange(event: Event): void {
  const slot = event.target as HTMLSlotElement;
  slot.parentElement?.classList.toggle(
    'custom',
    slot.assignedNodes().length > 0,
  );
}

/** Emits the transition events of the panel grid rows. */
export function handleAccordionItemTransition(
  item: WarAccordionItem,
  event: TransitionEvent,
): void {
  if (event.propertyName !== 'grid-template-rows') return;
  emitAccordionItemEvent(
    item,
    event.type === 'transitionrun' ? 'transition-start' : 'transition-end',
    { value: item.value, expanded: item.expanded },
  );
}

/** Hides the footer when it has neither text nor slotted content. */
export function syncAccordionItemFooter(item: WarAccordionItem): void {
  const footer = item.renderRoot.querySelector<HTMLElement>('.footer');
  const slot = footer?.querySelector('slot');
  if (footer && slot)
    footer.hidden = !item.footer && slot.assignedNodes().length === 0;
}
