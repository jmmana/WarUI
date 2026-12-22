import { type CSSResultGroup, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { en as menuBarEnglish } from '@warlockcode/warui-core/i18n/messages/menu-bar';
import { registerMessages } from '../../base/messages.js';
import { menuBarStyles } from './menu-bar-styles.js';
import { defineFeatures } from '../../base/features.js';
import { handleGlobalKey } from './menu-bar-keys.js';
import './menu-bar-types.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as Menus from './features/menus.js';
import type * as Theming from './features/theming.js';

registerMessages('menu-bar', 'en', menuBarEnglish);

import { getMenuBarHost } from './menu-bar-host.js';
import { MenuBarBaseItemProperties } from './menu-bar-base-item-properties.js';

/**
 * Application menu bar: top-level items that open menus, with keyboard
 * navigation, access keys, shortcuts, overflow and a collapsed mode.
 * Each menu is a `war-context-menu`, so every dropdown item type works.
 * @tag war-menu-bar
 * @slot start - Brand area before the items.
 * @slot end - Utilities after the items.
 * @fires {CustomEvent<{id: string}>} war-command - An item was activated.
 * @fires {CustomEvent<{id: string, open: boolean}>} war-menu-change - A top-level menu opened or closed.
 * @fires {CustomEvent<{id: string}>} war-before-menu-open - Cancel it to keep the menu closed.
 * @fires {CustomEvent<{href: string}>} war-navigate - A link was activated; cancel it to route yourself.
 * @fires {CustomEvent<{id: string, shortcut: string}>} war-shortcut-change - A custom shortcut was recorded.
 * @csspart bar - The row of items.
 * @csspart item - One top-level item.
 */
export class WarMenuBar extends MenuBarBaseItemProperties {
  /** Loaded when `items`, `brand` or `palette` is set; `full` loads them up front. */
  static override features = defineFeatures({
    menus: {
      props: { items: undefined },
      load: () => import('./features/menus.js'),
    },
    theming: {
      props: { brand: '', palette: '' },
      load: () => import('./features/theming.js'),
    },
  });

  static override styles: CSSResultGroup = [WarElement.styles, menuBarStyles];

  /** Registers document listeners and observers when the element connects. @exception default-path */
  override connectedCallback(): void {
    const host = getMenuBarHost(this);
    super.connectedCallback();
    const doc = this.ownerDocument;
    const view = doc.defaultView!;
    const resize = () => host.measure();
    const scroll = () => {
      const y = view.scrollY;
      host.offscreen =
        this.hideOnScroll && !host.opened && y > host.lastScroll && y > 40;
      host.lastScroll = y;
    };
    const pointer =
      (name: 'noteInput' | 'swipeStart' | 'swipeEnd') =>
      (event: PointerEvent) =>
        handleFeatureCall<typeof Menus>(this, 'menus', (menus) =>
          menus[name](host, event),
        );
    const down = pointer('swipeStart');
    const up = pointer('swipeEnd');
    const key = (event: KeyboardEvent) => handleGlobalKey(host, event);
    const cancel = () => (host.swipe = undefined);
    this.addEventListener('pointerdown', down, true);
    this.addEventListener('pointerup', up, true);
    this.addEventListener('pointercancel', cancel, true);
    this.addEventListener('pointerover', pointer('noteInput'), true);
    doc.addEventListener('keydown', key);
    view.addEventListener('resize', resize);
    view.addEventListener('scroll', scroll, { passive: true });
    const observer =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(resize);
    observer?.observe(this);
    this.disposables.add(() => {
      this.removeEventListener('pointerdown', down, true);
      this.removeEventListener('pointerup', up, true);
      this.removeEventListener('pointercancel', cancel, true);
      doc.removeEventListener('keydown', key);
      view.removeEventListener('resize', resize);
      view.removeEventListener('scroll', scroll);
      observer?.disconnect();
      clearTimeout(host.hoverTimer);
    });
  }

  /** Counts renders and applies the theme before each render. @exception default-path */
  protected override willUpdate(changed: PropertyValues): void {
    const host = getMenuBarHost(this);
    host.renders++;
    this.feature<typeof Theming>('theming')?.applyMenuBarTheme(this);
    // Only a plain dropdown button can be replaced, so only then is focus read.
    const focused = this.renderRoot?.querySelector('[data-lazy]')
      ? (this.shadowRoot?.activeElement as HTMLElement | null)
      : null;
    this.focusedTop = focused?.dataset.top;
    if (changed.has('items')) {
      host.widths.clear();
      host.hiddenCount = 0;
    }
  }

  private focusedTop: string | undefined;

  /** Keeps the focus on an item whose button the loaded dropdown replaced. */
  private handleTopFocus(): void {
    const top = this.focusedTop;
    if (!top || this.shadowRoot!.activeElement) return;
    const item = this.shadowRoot!.querySelector<HTMLElement>(`[data-top="${top}"]`);
    const menu = item?.parentElement as { updateComplete?: Promise<unknown> } | null;
    void Promise.resolve(menu?.updateComplete).then(() => item?.focus());
  }

  /** Syncs the position data attributes after each render. @exception default-path */
  protected override updated(changed: PropertyValues): void {
    const host = getMenuBarHost(this);
    this.handleTopFocus();
    this.toggleAttribute('data-offscreen', host.offscreen);
    this.toggleAttribute('data-bottom', host.low);
    if (changed.has('items') && this.items) host.restore();
    if (
      [
        'items',
        'maxVisible',
        'overflow',
        'breakpoint',
        'containerBreakpoint',
        'bottomBelow',
        'density',
        'orientation',
      ].some((key) => changed.has(key))
    )
      requestAnimationFrame(() => host.measure());
  }
}

defineWarElement('menu-bar', WarMenuBar);

export {
  type WarMenuBarItem,
  type WarMenuBarCommand,
  type WarMenuBarState,
} from './menu-bar-types.js';
