import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import 'lit/directives/style-map.js';
import 'lit/directives/repeat.js';
import { getFloating } from '@warlockcode/warui-core/dock/floating';
import '@warlockcode/warui-core/dock/tabs';
import '@warlockcode/warui-core/dock/docking';
import { normalizeLayout } from '@warlockcode/warui-core/dock/layout';
import '@warlockcode/warui-core/dock/document-area';
import type { DockValidationIssue } from '@warlockcode/warui-core/dock/validate';
import type { AnimateOptions as DockAnimateOptions } from './resize/animate.js';
import type { DockSizes } from './resize/persist.js';
import { parseIsDrawable } from './dock-manager-shape.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { dockStyles } from './dock-styles.js';
import { en as dockManagerMessages } from '@warlockcode/warui-core/i18n/messages/dock-manager';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures, loadFeature } from '../../base/features.js';
import './dock-manager-types.js';
import './dock-manager-zones.js';
import './dock-manager-base-properties.js';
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
 * @fires war-resize-start - A splitter starts to move. Detail: splitterId,
 * splitId, index, source (pointer, keyboard or api), sizesBefore, sizesAfter,
 * pixelsBefore and pixelsAfter. Sizes are shares, in logical order.
 * @fires war-resize - The sizes changed; once per frame while dragging.
 * @fires war-resize-end - The resize ended. `cancelled` is true after Escape.
 * @fires war-before-resize - Cancelable; detail has proposedSizes (shares) and
 * setSizes to change them.
 * @fires war-resize-rejected - A listener refused the sizes.
 * @fires war-before-collapse - Cancelable; a pane is about to collapse.
 * @fires war-before-expand - Cancelable; a pane is about to expand.
 * @fires war-collapse - A pane collapsed; detail has nodeId and the pixels.
 * @fires war-expand - A pane expanded again.
 * @fires war-splitter-dblclick - Cancelable; a splitter was double-clicked.
 * @fires war-container-resize - The dock changed size. Detail: width, height
 * and the shares of every split.
 * @csspart base
 * @csspart group
 * @csspart strip
 * @csspart tab
 * @csspart panel
 * @cssprop --war-splitter-color - Colour of a splitter.
 * @cssprop --war-splitter-hover-color - Colour of a splitter under the pointer.
 * @cssprop --war-splitter-hover-delay - Wait before that colour shows.
 * @cssprop --war-splitter-ghost-color - Colour of the line of a ghost drag.
 * @fires war-snap - A splitter entered a snap point.
 * @fires war-pane-content-resize - A pane has a new size and it stopped
 * changing. Detail: paneId, width, height.
 * @fires war-layout-error - The assigned layout has faults. Detail: errors.
 * @csspart divider
 * @csspart linked - A divider that moves with others.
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
    resize: {
      props: { splits: false },
      load: () => import('./features/resize.js'),
    },
    floating: {
      props: { floats: false },
      load: () => import('./features/floating.js'),
    },
  });

  constructor() {
    super();
  }

  /**
   * Sets the sizes of one split, in shares, `'px'` or `'%'`. `options.animate`
   * moves the panes there. Resolves with the shares applied.
   */
  async setSizes(
    splitId: string,
    sizes: (number | string)[],
    options?: DockAnimateOptions,
  ): Promise<number[]> {
    return (await this.loadResize()).setSizes(this, splitId, sizes, options);
  }

  /** The configured size and the pixels of each pane of one split. */
  async getSizes(
    splitId: string,
  ): Promise<{ size: number | string; pixels: number }[]> {
    return (await this.loadResize()).getSizes(this, splitId);
  }

  /** Puts back the first sizes of one split, or of all of them. */
  async resetSizes(
    splitId?: string,
    options?: DockAnimateOptions,
  ): Promise<void> {
    return (await this.loadResize()).handleReset(this, splitId, options);
  }

  /**
   * Collapses the child of a split with this node id; false when it cannot
   * collapse, already is, or a listener refused.
   */
  async collapsePane(
    nodeId: string,
    options?: DockAnimateOptions,
  ): Promise<boolean> {
    const resize = await this.loadResize();
    return resize.setCollapsed(this, nodeId, true, options);
  }

  /** Expands a collapsed child of a split to the size it had. */
  async expandPane(
    nodeId: string,
    options?: DockAnimateOptions,
  ): Promise<boolean> {
    const resize = await this.loadResize();
    return resize.setCollapsed(this, nodeId, false, options);
  }

  /** The sizes and collapsed panes, to be stored by the app. */
  async saveSizes(): Promise<DockSizes> {
    return (await this.loadResize()).getSizesToSave(this);
  }

  /** Puts saved sizes back, matching panes by their node id. */
  async restoreSizes(
    state: DockSizes | string,
    options?: { strict?: boolean },
  ): Promise<void> {
    return (await this.loadResize()).setSavedSizes(this, state, options);
  }

  /** Every fault of a layout, each with a path, a code and a message. */
  async validateLayout(
    config: unknown,
    options?: { strict?: boolean },
  ): Promise<DockValidationIssue[]> {
    return (await this.loadResize()).getFaults(this, config, options);
  }

  /** The resize code, for the methods that need it. */
  private async loadResize(): Promise<typeof import('./features/resize.js')> {
    if (!this.hasUpdated) await this.updateComplete;
    const resize = await loadFeature<typeof import('./features/resize.js')>(
      this,
      'resize',
    );
    if (!resize) throw new Error('war-dock-manager: resize code did not load');
    return resize;
  }

  /** Parses a new `layout` value into the dock tree before an update. */
  protected override willUpdate(changed: PropertyValues): void {
    const host = getDockManagerHost(this);
    super.willUpdate(changed);
    if (changed.has('layout') && this.layout !== host.source) {
      host.source = this.layout;
      if (this.layout) {
        try {
          if (!parseIsDrawable(this.layout.root))
            throw new TypeError(
              'Every layout node and pane must be an object.',
            );
          host.current = normalizeLayout(this.layout).layout;
        } catch (error) {
          host.current = null;
          this.fail(error);
        }
      } else host.current = null;
    }
    for (const root of host.roots()) host.markVisited(root);
    this.floats = host.current ? getFloating(host.current).length > 0 : false;
    // A layout that cannot be drawn still loads the code that says why.
    const root = host.current?.root ?? this.layout?.root;
    this.splits = root?.type === 'split';
  }

  /** Restores the saved signature when the element connects. */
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

  /** Measures the dock and keeps the active tab in view after an update. */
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

  /** Renders the dock tree with its keyboard handling. */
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
