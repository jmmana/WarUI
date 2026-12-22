import { html, type PropertyDeclarations, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import type { WarMegaMenuItem } from './mega-menu-model.js';
import { megaMenuStyles } from './mega-menu-styles.js';
import { en as megaMenuMessages } from '@warlockcode/warui-core/i18n/messages/mega-menu';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import type { WarMegaMenuState } from './mega-menu-types.js';
import { MEGA_MENU_REGISTRY } from './mega-menu-registry.js';
import { WarMegaMenuBaseRenderShell } from './mega-menu-base-render-shell.js';
import { getMegaMenuHost } from './mega-menu-host.js';

registerMessages('mega-menu', 'en', megaMenuMessages);

export type { WarMegaMenuState };

/**
 * @tag war-mega-menu
 *
 * A navigation bar whose items open large panels of links. Items come from
 * `items` or from the children: a link, or an element with `data-label`
 * holding `data-heading` groups of links.
 *
 * @fires war-menu-open - A panel opened.
 * @fires war-menu-close - A panel closed.
 * @fires war-before-open - Cancelable; a panel is about to open.
 * @fires war-link-click - A link was used.
 * @fires war-navigate - Cancelable; a link is about to navigate.
 * @fires war-menu-update - The items were replaced.
 * @fires war-search - The search text changed.
 * @csspart bar
 * @csspart item
 * @csspart panel
 * @csspart link
 * @csspart backdrop
 * @csspart trail
 * @slot start - Brand area before the items.
 * @slot end - Utilities after the items.
 * @slot - Markup items.
 * @cssprop --war-mega-bg - Bar and panel background.
 * @cssprop --war-mega-accent - Accent colour.
 * @cssprop --war-mega-panel-max - Widest contained panel.
 */
export class WarMegaMenu extends WarMegaMenuBaseRenderShell {
  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    panel: {
      props: {
        opened: '',
        isMobileOpen: false,
        query: '',
        searchable: false,
        fallback: false,
        printLayout: false,
      },
      load: () => import('./features/panel.js'),
    },
    bottom: {
      props: { mobileMode: 'accordion' },
      load: () => import('./features/bottom.js'),
    },
    mobile: {
      props: { mobileMode: 'accordion', isMobileOpen: false },
      load: () => import('./features/mobile.js'),
    },
  });

  static readonly suffix = 'mega-menu';

  static override styles = [WarKitElement.styles as never, megaMenuStyles];
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    items: { attribute: false },
    version: { type: Number },
    pattern: {},
    trigger: {},
    openDelay: { type: Number, attribute: 'open-delay' },
    closeDelay: { type: Number, attribute: 'close-delay' },
    safeTriangle: { type: Boolean, attribute: 'safe-triangle' },
    openOnFocus: { type: Boolean, attribute: 'open-on-focus' },
    closeOnScroll: { type: Boolean, attribute: 'close-on-scroll' },
    animation: {},
    backdrop: { type: Boolean },
  };

  declare items: WarMegaMenuItem[];
  declare version: number;
  declare pattern: 'disclosure' | 'menu';
  declare trigger: 'hover' | 'click' | 'both';
  declare openDelay: number;
  declare closeDelay: number;
  declare safeTriangle: boolean;
  declare openOnFocus: boolean;
  declare closeOnScroll: boolean;
  declare animation: 'none' | 'fade' | 'slide';
  declare backdrop: boolean;

  constructor() {
    super();
    this.items = [];
    this.version = 1;
    this.pattern = 'disclosure';
    this.trigger = 'click';
    this.openDelay = 120;
    this.closeDelay = 200;
    this.safeTriangle = true;
    this.openOnFocus = false;
    this.closeOnScroll = false;
    this.animation = 'fade';
    this.backdrop = false;
  }

  // ------------------------------------------------------- lifecycle

  /** Restores the saved signature when the element connects. */
  override connectedCallback(): void {
    const host = getMegaMenuHost(this);
    super.connectedCallback();
    MEGA_MENU_REGISTRY.add(this);
    host.usage = this.load(host.usage, ':usage');
    this.addEventListener('keydown', host.handleKey);
    this.addEventListener('focusout', host.onFocusOut);
    this.addEventListener('pointermove', host.onMove);
    this.ownerDocument.addEventListener('pointerdown', host.handleOutside, true);
    globalThis.addEventListener?.('scroll', host.onScroll, { passive: true });
    for (const name of ['popstate', 'hashchange', 'war-route-change'])
      globalThis.addEventListener?.(name, host.handleRoute);
    if (typeof ResizeObserver !== 'undefined') {
      host.observer = new ResizeObserver(() => host.measure());
      host.observer.observe(this);
    }
    if (typeof MutationObserver !== 'undefined') {
      host.mutations = new MutationObserver(() => host.readMarkup());
      host.mutations.observe(this, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
      });
    }
    host.readMarkup();
    host.measure();
  }

  /** Aborts any handoff in progress when the element disconnects. */
  override disconnectedCallback(): void {
    const host = getMegaMenuHost(this);
    super.disconnectedCallback();
    MEGA_MENU_REGISTRY.delete(this);
    this.removeEventListener('keydown', host.handleKey);
    this.removeEventListener('focusout', host.onFocusOut);
    this.removeEventListener('pointermove', host.onMove);
    this.ownerDocument.removeEventListener('pointerdown', host.handleOutside, true);
    globalThis.removeEventListener?.('scroll', host.onScroll);
    for (const name of ['popstate', 'hashchange', 'war-route-change'])
      globalThis.removeEventListener?.(name, host.handleRoute);
    host.observer?.disconnect();
    host.mutations?.disconnect();
    clearTimeout(host.timer);
  }

  /** Resets the overflow measurement when items or overflow change. */
  protected override willUpdate(changed?: PropertyValues): void {
    const host = getMegaMenuHost(this);
    super.willUpdate(changed);
    if (changed?.has('items') || changed?.has('overflow'))
      host.visibleCount = -1;
  }

  /** Syncs sticky, collapse and overflow state after an update. */
  protected override updated(changed: PropertyValues): void {
    const host = getMegaMenuHost(this);
    super.updated(changed);
    this.toggleAttribute('data-sticky', this.sticky !== 'none');
    if (changed.has('collapseBelow') && this.hasUpdated) host.measure();
    host.fit();
    if (changed.has('sticky') && this.sticky !== 'hide-on-scroll')
      this.removeAttribute('data-hidden');
  }

  /** Renders the menu, or a plain list in fallback mode. */
  protected override render(): TemplateResult {
    const host = getMegaMenuHost(this);
    const model = this.model;
    if (this.fallback)
      return this.kit(html`${host.renderPlainList(model, 'plain')}${this.renderExtras()}`);
    return this.kit(host.renderNavigation(model));
  }
}

defineWarElement('mega-menu', WarMegaMenu);

declare global {
  interface HTMLElementTagNameMap {
    'war-mega-menu': WarMegaMenu;
  }
}
