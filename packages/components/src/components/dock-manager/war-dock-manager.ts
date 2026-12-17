import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { repeat } from 'lit/directives/repeat.js';
import {
  dockPane,
  floatPane,
  getFloating,
} from '@warlockcode/warui-core/dock/floating';
import {
  closePaneGuarded,
  reorderPane,
} from '@warlockcode/warui-core/dock/tabs';
import { dockAt, type DockZone } from '@warlockcode/warui-core/dock/docking';
import {
  normalizeLayout,
  resizeDividerByKey,
  type DockLayout,
} from '@warlockcode/warui-core/dock/layout';
import {
  type DockNode,
  type DockPane,
} from '@warlockcode/warui-core/dock/document-area';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { dockStyles } from './dock-styles.js';
import { en as dockManagerMessages } from '@warlockcode/warui-core/i18n/messages/dock-manager';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import {
  type WarDockTabPosition,
  type WarDockTabSizing,
  type WarDockOverflow,
  type WarDockTabContext,
  type DragState,
} from './dock-manager-types.js';
import { str, ZONES } from './dock-manager-zones.js';
import { WarDockManagerBaseProperties } from './dock-manager-base-properties.js';
import { WarDockManagerBaseGroupRender } from './dock-manager-base-group-render.js';
import { getDockManagerHost } from './dock-manager-host.js';

registerMessages('dock-manager', 'en', dockManagerMessages);

/**
 * @tag war-dock-manager
 *
 * Tab groups, split areas and floating panels described by a layout object.
 * The content of a pane is the child element with `slot` equal to the pane id.
 *
 * @fires war-pane-activate - A pane became the active tab of its group.
 * @fires war-pane-close - Cancelable; a pane is about to close.
 * @fires war-pane-reorder - A tab changed place inside its group.
 * @fires war-pane-dock - A pane was docked next to or into another group.
 * @fires war-pane-float - A pane became a floating panel or was docked again.
 * @fires war-maximize - A group was maximised or restored.
 * @fires war-layout-change - The layout changed; detail has the new layout.
 * @csspart base
 * @csspart group
 * @csspart strip
 * @csspart tab
 * @csspart panel
 * @csspart divider
 * @csspart zone
 * @slot - Pane contents; each child uses the pane id as its slot name.
 */
export class WarDockManager extends WarDockManagerBaseGroupRender {
  static readonly suffix = 'dock-manager';

  static override styles = [WarKitElement.styles as never, dockStyles];

  /** Loaded when one of their properties is set; `dock-manager/full` loads all. */
  static override features = defineFeatures({
    menu: {
      props: {
        overflow: 'scroll',
        overflowing: null,
        menuOpen: '',
        compact: false,
      },
      load: () => import('./features/menu.js'),
    },
    floating: {
      props: { floats: false },
      load: () => import('./features/floating.js'),
    },
  });

  constructor() {
    super();
  }

  protected override willUpdate(changed: PropertyValues): void {
    const host = getDockManagerHost(this);
    super.willUpdate(changed);
    if (changed.has('layout') && this.layout !== host.source) {
      host.source = this.layout;
      if (this.layout) {
        try {
          host.current = normalizeLayout(this.layout).layout;
        } catch (error) {
          host.current = null;
          this.fail(error);
        }
      } else host.current = null;
    }
    for (const root of host.roots()) host.markVisited(root);
    this.floats = host.current ? getFloating(host.current).length > 0 : false;
  }

  override connectedCallback(): void {
    const host = getDockManagerHost(this);
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      host.observer = new view.ResizeObserver(() => host.measure());
      host.observer.observe(this);
    }
  }

  override disconnectedCallback(): void {
    const host = getDockManagerHost(this);
    host.observer?.disconnect();
    host.observer = null;
    super.disconnectedCallback();
  }

  protected override updated(changed: PropertyValues): void {
    const host = getDockManagerHost(this);
    super.updated(changed);
    host.measure();
    if (!this.hasUpdated) return;
    const active =
      this.renderRoot.querySelector<HTMLElement>('.tab[data-active]');
    if (
      active &&
      typeof active.scrollIntoView === 'function' &&
      changed.has('current' as never)
    ) {
      active.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  protected override render(): TemplateResult {
    const host = getDockManagerHost(this);
    const body = html`<div
      class="dock"
      role="group"
      aria-label=${this.label || this.text('dockManagerLabel')}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Escape' && this.menuOpen) this.menuOpen = '';
        if (e.key === 'Escape' && this.maximizedId) this.maximize(null);
      }}
    >
      ${host.current ? host.renderNode(host.current.root) : nothing}
      ${this.renderFeature('floating')}
      <div class="live" role="status" aria-live="polite">
        ${host.announcement}
      </div>
    </div>`;
    return this.kit(body);
  }
}

defineWarElement('dock-manager', WarDockManager);

declare global {
  interface HTMLElementTagNameMap {
    'war-dock-manager': WarDockManager;
  }
}

export {
  type WarDockTabPosition,
  type WarDockTabSizing,
  type WarDockOverflow,
  type WarDockTabContext,
} from './dock-manager-types.js';
