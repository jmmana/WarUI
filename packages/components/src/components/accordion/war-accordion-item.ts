import type { PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { accordionItemStyles } from './accordion-styles.js';
import { loadAccordionItemContent } from './accordion-item-content.js';
import {
  handleAccordionItemConnected,
  handleAccordionItemFirstUpdate,
  handleAccordionItemUpdated,
  handleAccordionItemWillUpdate,
} from './accordion-item-lifecycle.js';
import { renderAccordionItem } from './accordion-item-render.js';
import { getAccordionItemState } from './accordion-item-state.js';
import {
  getAccordionItemCustomTrigger,
  handleAccordionItemClick,
  handleAccordionItemCustomKey,
} from './accordion-item-trigger.js';
import { WarAccordionItemTextProps } from './accordion-item-props-text.js';

export type { TemplateResult as WarAccordionTemplateResult } from 'lit';
export type {
  WarAccordionItemSubtitlePosition,
  WarAccordionItemIconPosition,
  WarAccordionItemIndicatorPosition,
  WarAccordionTrigger,
  WarAccordionTriggerZone,
  WarAccordionItemFooterAlign,
  WarAccordionSlotContext,
  WarAccordionSlotRenderer,
  WarAccordionItemMount,
  WarAccordionLoadState,
  WarAccordionLoader,
  WarAccordionContentRenderer,
} from './accordion-item-types.js';
import type {
  WarAccordionContentRenderer,
  WarAccordionLoader,
  WarAccordionSlotRenderer,
} from './accordion-item-types.js';

const HEADER_SLOTS = [
  'header',
  'title',
  'subtitle',
  'badge',
  'icon',
  'headerActions',
];

/**
 * One header and panel pair of a `war-accordion-list`.
 *
 * @tag war-accordion-item
 *
 * @slot header - Header content; replaces the `header` text.
 * @slot title - Title line inside the header.
 * @slot subtitle - Secondary line inside the header.
 * @slot icon - Header icon.
 * @slot badge - Header badge.
 * @slot panel - Panel content.
 * @slot footer - Footer shown at the bottom of the open panel.
 * @csspart trigger - Header button.
 * @csspart panel - Panel region.
 * @fires {CustomEvent} war-accordion-item-toggle - Header activation, handled by the parent accordion.
 * @fires {CustomEvent} war-accordion-select - Selection box change.
 */
export class WarAccordionItem extends WarAccordionItemTextProps {
  static override styles = [WarElement.styles, accordionItemStyles];
  scrollIntoViewOnExpand = false;
  get isMounted(): boolean {
    return getAccordionItemState(this).mounted ?? false;
  }

  /** Prepare content without changing expansion or focus. */
  async prefetch(): Promise<void> {
    const state = getAccordionItemState(this);
    if (state.prepared) return state.loading;
    state.prepared = true;
    this.emit('prefetch-start', { value: this.value });
    if (this.loader && this.loadState === 'idle')
      state.loading = loadAccordionItemContent(this);
    this.requestUpdate();
    await this.updateComplete;
    await state.loading;
  }

  /** Discard closed content and its loaded/template state. */
  purge(): void {
    if (this.expanded) return;
    const state = getAccordionItemState(this);
    state.prepared = false;
    state.opened = false;
    state.controller?.abort();
    state.loading = undefined;
    this.loadState = 'idle';
    this.loaded = '';
    state.cloned = undefined;
    state.sanitized = undefined;
    if (state.panelDefaults) {
      for (const node of this.querySelectorAll(':scope > [slot="panel"]'))
        node.remove();
      for (const node of state.panelDefaults) this.append(node.cloneNode(true));
    }
    this.requestUpdate();
  }
  /** Loads the panel text on first open. */
  loader?: WarAccordionLoader;
  /** Builds the panel content on demand. */
  renderContent?: WarAccordionContentRenderer;
  /** Custom header content; receives the item state so labels can react to it. */
  renderHeader?: WarAccordionSlotRenderer;
  /** Custom indicator content; receives the item state. */
  renderIndicator?: WarAccordionSlotRenderer;
  /** Template cloned into the panel. */
  template?: HTMLTemplateElement;
  constructor() {
    super();
    getAccordionItemState(this);
    this.addEventListener('click', (event) => {
      const path = event.composedPath();
      if (path.find((node) => node instanceof WarAccordionItem) !== this)
        return;
      if (
        path.some(
          (node) =>
            node instanceof Element &&
            (node.getAttribute('part') === 'trigger' ||
              HEADER_SLOTS.includes(node.getAttribute('slot') ?? '')),
        )
      )
        handleAccordionItemClick(this, event);
    });
    this.addEventListener('keydown', (event) =>
      handleAccordionItemCustomKey(this, event),
    );
  }

  /** Starts loading, or loads again after an error. */
  retry(): void {
    void loadAccordionItemContent(this);
  }

  /** Moves focus to the header button. */
  override focus(options?: FocusOptions): void {
    (
      getAccordionItemCustomTrigger(this) ??
      this.renderRoot.querySelector('button')
    )?.focus(options);
  }

  /** Resolves when the open or close transition of the panel has ended. */
  transitionEnd(): Promise<void> {
    const animation = getAccordionItemState(this).animation;
    if (animation)
      return animation.finished.then(
        () => undefined,
        () => undefined,
      );
    const panel = this.renderRoot.querySelector<HTMLElement>('.panel');
    if (!panel) return Promise.resolve();
    const style = getComputedStyle(panel);
    const total =
      parseFloat(style.transitionDuration) + parseFloat(style.transitionDelay);
    if (!this.ready || !(total > 0)) return Promise.resolve();
    return new Promise((resolve) => {
      const done = (): void => {
        clearTimeout(timer);
        panel.removeEventListener('transitionend', done);
        resolve();
      };
      const timer = setTimeout(done, total * 1000 + 50);
      panel.addEventListener('transitionend', done);
    });
  }

  protected override firstUpdated(): void {
    handleAccordionItemFirstUpdate(this);
  }

  protected override willUpdate(changed: PropertyValues): void {
    handleAccordionItemWillUpdate(this, changed);
  }

  protected override updated(changed: PropertyValues): void {
    handleAccordionItemUpdated(this, changed);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    handleAccordionItemConnected(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    const state = getAccordionItemState(this);
    ++state.revision;
    state.animation?.cancel();
    state.controller?.abort();
    clearTimeout(state.hoverTimer);
  }

  focusHandle(): void {
    this.renderRoot?.querySelector<HTMLElement>('.drag-handle')?.focus();
  }

  override render() {
    return renderAccordionItem(this);
  }
}

defineWarElement('accordion-item', WarAccordionItem);
