import { testIdRegistry } from './accordion-list-sticky.js';
import { WarAccordionListeners } from './accordion-list-listeners.js';
import {
  subscribeAccordionLocale,
  registerLocale,
} from './accordion-messages.js';

import { defineWarElement } from '../../base/registration.js';

import { WarElement } from '../../base/war-element.js';
import { accordionStyles } from './accordion-styles.js';

import { WarAccordionItem } from './war-accordion-item.js';
import { defineFeatures } from '../../base/features.js';
import type * as Sticky from './features/sticky.js';

export type {
  WarAccordionExpandMode,
  WarAccordionOverflowPolicy,
  WarAccordionModeChangeStrategy,
  WarAccordionSearchScope,
  WarAccordionAutoExpand,
  WarAccordionFilterCombine,
  WarAccordionFilterPredicate,
  WarAccordionSource,
  WarAccordionErrorCode,
  WarAccordionGuard,
  WarAccordionPersistence,
  WarAccordionBulkResult,
  WarAccordionData,
  WarAccordionChangeDetail,
  WarAccordionExpandedDetail,
  WarAccordionResult,
  WarAccordionMethodOptions,
  WarAccordionFocusOnRemove,
  WarAccordionOrientation,
  WarAccordionHeaderWrap,
  WarAccordionAlignment,
  WarAccordionSSRMountStrategy,
  WarAccordionMountStrategy,
  WarAccordionDefaults,
} from './accordion-list-types.js';
import type { WarAccordionDefaults } from './accordion-list-types.js';

const accordionDefaults: Partial<WarAccordionDefaults> = {};
export function setWarAccordionDefaults(
  defaults: Partial<WarAccordionDefaults>,
): void {
  Object.assign(accordionDefaults, defaults);
}
export function resetWarAccordionDefaults(): void {
  for (const key of Object.keys(accordionDefaults))
    delete accordionDefaults[key as keyof WarAccordionDefaults];
}
let instanceCounter = 0;

/**
 * A group of expandable sections.
 *
 * The tag is `war-accordion-list` because `war-accordion` is the disclosure
 * panel group of `war-collapse`.
 *
 * @tag war-accordion-list
 *
 * @slot - `war-accordion-item` elements.
 * @slot empty - Shown while there are no items.
 * @fires war-expanded-change - Requested or applied expanded values after one action.
 * @fires war-before-expand - Cancelable, before an item opens.
 * @fires war-before-collapse - Cancelable, before an item closes.
 * @fires war-item-expand - An item opened.
 * @fires war-item-collapse - An item closed.
 * @fires war-items-change - A new `items` array was set.
 * @fires {CustomEvent} themeChange
 */
export class WarAccordion extends WarAccordionListeners {
  /** Loaded when one of their properties is set; `accordion/full` loads all. */
  static override features = defineFeatures({
    theme: {
      props: { theme: '' },
      load: () => import('./features/theme.js'),
    },
    reorder: {
      props: { reorderable: false },
      load: () => import('./features/reorder.js'),
    },
    sticky: {
      props: { stickyHeaders: false, stickySections: false, stickyOffset: 0 },
      load: () => import('./features/sticky.js'),
    },
    search: {
      props: {
        searchable: false,
        searchQuery: '',
        filterPredicate: undefined,
        matchNavigation: false,
        highlightMatches: false,
      },
      load: () => import('./features/search.js'),
    },
    persist: {
      props: { persistKey: '', persistStorage: 'local' },
      load: () => import('./features/persist.js'),
    },
  });
  #dateTimer?: ReturnType<typeof setInterval>;
  static registerLocale = registerLocale;
  #unsubscribeLocale?: () => void;

  static override styles = [WarElement.styles, accordionStyles];
  override readonly instanceId = `war-accordion-instance-${++instanceCounter}`;
  /** Nearest ancestor accordion, across shadow boundaries. */
  get parentInstance(): WarAccordion | undefined {
    let node: Node | null = this.parentNode;
    while (node) {
      if (node instanceof ShadowRoot) node = node.host;
      else if (node instanceof WarAccordion) return node;
      else node = node.parentNode;
    }
    return undefined;
  }
  get depth(): number {
    let depth = 0;
    for (let up = this.parentInstance; up; up = up.parentInstance) depth++;
    return depth;
  }
  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const own =
      typeof detail === 'object' && detail !== null && !Array.isArray(detail)
        ? { ...detail, instanceId: this.instanceId, depth: this.depth }
        : detail;
    return super.emit(name, own, options);
  }
  constructor() {
    super();
    this.setInvalidListeners();
    this.setRequestListeners();
    this.setPanelListeners();
    this.addEventListener('keydown', this.#handleNavigationKey);
    this.#setFocusListeners();
    this.setToggleListeners();
    Object.assign(this, accordionDefaults);
  }
  /** Tracks which header has focus. */
  #setFocusListeners(): void {
    this.addEventListener('focusin', (event) => {
      this.focusOwner = this.getItems().find((item) =>
        event.composedPath().includes(item),
      );
      const from = event.composedPath()[0];
      if (!(from instanceof HTMLButtonElement)) return;
      const item = this.getItems().find((entry) =>
        event.composedPath().includes(entry),
      );
      if (item) {
        if (
          event.composedPath().find((node) => node instanceof WarAccordion) !==
          this
        )
          return;
        this.activeItemId = item.value;
        this.focusedIndex =
          this.indices.get(item.value) ?? this.getItems().indexOf(item);
        this.emit('focusheader', {
          index: this.focusedIndex,
          value: item.value,
        });
        this.updateTabStops();
        this.emit('focus-change', {
          value: item.value,
          index: this.getItems().indexOf(item),
        });
        this.emit('item-focus', {
          value: item.value,
          index: this.getItems().indexOf(item),
        });
      }
    });
  }
  /** Arrow keys, Home and End move between the headers of this accordion. */
  #handleNavigationKey = (event: KeyboardEvent): void => {
    if (event.isComposing || !this.arrowNavigation || !this.keyboardNavigation)
      return;
    const path = event.composedPath();
    const from = path[0];
    if (!(from instanceof HTMLElement)) return;
    if (
      from.getAttribute('part') !== 'trigger' &&
      !from.matches(
        '[warAccordionTrigger], [war-accordion-trigger], [data-war-accordion-trigger]',
      )
    )
      return;
    if (path.find((node) => node instanceof WarAccordion) !== this) return;
    const owner = path.find((node) => node instanceof WarAccordionItem);
    const values = this.#getNavigableValues();
    const index = values.indexOf(owner?.value ?? '');
    if (index < 0 || event.defaultPrevented) return;
    const next = this.#getNextIndex(event.key, index, values.length);
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    this.focusItem(values[next]!);
  };
  /** The values the arrow keys move between. */
  #getNavigableValues(): string[] {
    return this.virtualize && this.items
      ? this.items.flatMap((entry, index) =>
          entry && !entry.disabled ? [this.getEntryKey(entry, index)] : [],
        )
      : this.getItems()
          .filter((item) => !item.disabled && !item.hidden)
          .map((item) => item.value);
  }
  /** The keys that move forward and back for the orientation and direction. */
  #getArrowKeys(): [forward: string, backward: string] {
    const rtl =
      getComputedStyle(this).direction === 'rtl' || this.dir === 'rtl';
    if (this.orientation === 'horizontal')
      return rtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    if (this.writingModeAware && this.getWritingMode() !== 'horizontal-tb')
      return this.getWritingMode() === 'vertical-rl'
        ? ['ArrowLeft', 'ArrowRight']
        : ['ArrowRight', 'ArrowLeft'];
    return ['ArrowDown', 'ArrowUp'];
  }
  /** The index a key moves to, or undefined for other keys. */
  #getNextIndex(key: string, index: number, count: number): number | undefined {
    const [forward, backward] = this.#getArrowKeys();
    if (key === forward)
      return this.loopFocus
        ? (index + 1) % count
        : Math.min(index + 1, count - 1);
    if (key === backward)
      return this.loopFocus
        ? (index - 1 + count) % count
        : Math.max(index - 1, 0);
    return key === 'Home' ? 0 : key === 'End' ? count - 1 : undefined;
  }
  override connectedCallback(): void {
    super.connectedCallback();
    const printView = this.ownerDocument.defaultView;
    printView?.addEventListener('beforeprint', this.handleBeforePrint);
    printView?.addEventListener('afterprint', this.handleAfterPrint);
    this.#dateTimer = setInterval(() => {
      if (this.metaFormat.dateStyle === 'relative') this.requestUpdate();
    }, 60_000);

    this.#unsubscribeLocale = subscribeAccordionLocale(() =>
      this.requestUpdate(),
    );
    window.addEventListener('hashchange', this.handleHashChange);
    window.addEventListener('popstate', this.handleHashChange);
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.ownerDocument.defaultView?.removeEventListener(
      'beforeprint',
      this.handleBeforePrint,
    );
    this.ownerDocument.defaultView?.removeEventListener(
      'afterprint',
      this.handleAfterPrint,
    );
    this.feature<typeof Sticky>('sticky')?.closeSticky(this);
    if (this.registeredPrefix !== undefined)
      testIdRegistry.get(this.registeredPrefix)?.delete(this);
    this.registeredPrefix = undefined;
    clearInterval(this.#dateTimer);
    this.#unsubscribeLocale?.();
    this.virtualObserver?.disconnect();
    cancelAnimationFrame(this.virtualFrame);
    clearTimeout(this.announceTimer);
    this.announcedChanges.clear();
    this.resizeObserver?.disconnect();
    this.observed.clear();
    cancelAnimationFrame(this.measureFrame);
    this.measureFrame = 0;
    this.heights.clear();
    ++this.bulkGeneration;
    this.cancelStagger?.();
    this.deferCancel?.();
    this.intersection?.disconnect();
    for (const timer of this.intentTimers.values()) clearTimeout(timer);
    this.intentTimers.clear();
    window.removeEventListener('hashchange', this.handleHashChange);
    window.removeEventListener('popstate', this.handleHashChange);
  }
  protected override getHeadingLevel(): number {
    if (this.headingLevel !== 'auto')
      return Math.min(6, Math.max(1, Number(this.headingLevel)));
    let node: Node | null = this.parentNode;
    while (node) {
      if (node instanceof WarAccordion)
        return Math.min(6, node.getHeadingLevel() + 1);
      node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
    }
    return 3;
  }
}

void WarAccordionItem;
defineWarElement('accordion-list', WarAccordion);
