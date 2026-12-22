import type { WarAccordionItem } from './war-accordion-item.js';

/** Slots the item renders itself; other children are ignored. */
export const ITEM_OWN_SLOTS = new Set([
  'headerActions',
  'header',
  'title',
  'subtitle',
  'icon',
  'badge',
  'panel',
  'footer',
]);

/** Internal state of one item, kept out of the element. */
export interface WarAccordionItemState {
  animation?: Animation;
  panelDefaults?: Node[];
  prepared: boolean;
  closing: boolean;
  revision: number;
  loading?: Promise<void>;
  opened: boolean;
  mounted?: boolean;
  controller?: AbortController;
  cloned?: { source: HTMLTemplateElement; node: Node };
  sanitized?: { source: string; node: Node };
  hoverTimer?: number;
  handledClicks: WeakSet<Event>;
  fallbackId: string;
}

/** The protected load fields of an item, opened for the module functions. */
export interface WarAccordionItemLoadFields {
  loaded: string;
  spinnerVisible: boolean;
}

let sequence = 0;
const states = new WeakMap<object, WarAccordionItemState>();

/** Returns the item state, created on first use. */
export function getAccordionItemState(item: object): WarAccordionItemState {
  let state = states.get(item);
  if (!state) {
    state = {
      prepared: false,
      closing: false,
      revision: 0,
      opened: false,
      handledClicks: new WeakSet<Event>(),
      fallbackId: `war-accordion-item-${++sequence}`,
    };
    states.set(item, state);
  }
  return state;
}

/** Returns the protected load fields of the item. */
export function getAccordionItemLoadFields(
  item: WarAccordionItem,
): WarAccordionItemLoadFields {
  return item as unknown as WarAccordionItemLoadFields;
}

/** Dispatches an item event through the protected emit of the element. */
export function emitAccordionItemEvent(
  item: WarAccordionItem,
  name: string,
  detail: unknown,
): void {
  (item as unknown as { emit(name: string, detail: unknown): boolean }).emit(
    name,
    detail,
  );
}

/** Returns the id prefix, or the generated fallback id. */
export function getAccordionItemId(item: WarAccordionItem): string {
  return item.idPrefix || getAccordionItemState(item).fallbackId;
}

/** Returns the test id of a part when test ids are enabled. */
export function getAccordionItemTestId(
  item: WarAccordionItem,
  part: string,
): string | undefined {
  return item.testIdsEnabled
    ? `${item.testIdPrefix}-${part}-${item.testId || item.value}`
    : undefined;
}
