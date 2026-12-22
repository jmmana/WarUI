import { type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import './grid-system-model.js';
import { gridSystemStyles } from './grid-system-styles.js';
import { en as gridSystemMessages } from '@warlockcode/warui-core/i18n/messages/grid-system';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';

import type { WarGridSystemCell, WarGridSystemLayout } from './grid-system-types.js';

const INTERACTION_EVENTS = ['keydown', 'pointerdown', 'pointermove', 'focusin', 'focusout', 'mouseover', 'mouseout'];

registerMessages('grid-system', 'en', gridSystemMessages);

export type { WarGridSystemCell, WarGridSystemLayout };

import { getGridSystemHost } from './grid-system-host.js';
import { GridSystemBaseColumnProperties } from './grid-system-base-column-properties.js';

/**
 * @tag war-grid-system
 *
 * A responsive layout grid. Children are cells and accept `data-span`
 * (`12 md:6`), `data-row-span`, `data-start`, `data-end`, `data-offset`,
 * `data-area`, `data-order`, `data-hide-below`, `data-show-above`,
 * `data-align-self`, `data-aspect-ratio`, `data-tooltip`, `data-sticky`,
 * `data-spacer`, `data-divider` and `data-key`.
 *
 * @fires war-breakpoint-change - The grid crossed a breakpoint.
 * @fires war-layout-change - Cells moved or changed size.
 * @fires war-cell-move - A cell was moved.
 * @fires war-cell-resize - A cell changed its span.
 * @csspart base
 * @csspart container
 * @csspart cell
 * @csspart overlay
 * @csspart badge
 * @csspart empty
 * @slot - The cells.
 * @slot empty - Content of the empty state.
 * @cssprop --war-grid-system-gap - Space between cells.
 * @cssprop --war-grid-system-cell-bg - Cell background.
 * @cssprop --war-grid-system-cell-radius - Cell corners.
 */
export class WarGridSystem extends GridSystemBaseColumnProperties {
  static readonly suffix = 'grid-system';


  /** Loaded when `masonry` is set; `grid-system/full` loads all. */
  static override features = defineFeatures({
    masonry: {
      props: { masonry: false },
      load: () => import('./features/masonry.js'),
    },
    guides: {
      props: { debug: false, overlay: false },
      load: () => import('./features/guides.js'),
    },
    print: {
      props: { printColumns: 0 },
      load: () => import('./features/print.js'),
    },
    animate: {
      props: { animated: false },
      load: () => import('./features/animate.js'),
    },
    interaction: { props: { reorderable: false, resizableCells: false }, load: () => import('./features/interaction.js') },
  });


  static override styles = [WarKitElement.styles as never, gridSystemStyles];




  /** Emits the measure event with the current layout stats. @exception default-path */
  private requestStats(): void {
    const host = getGridSystemHost(this);
    this.dispatchEvent(
      new CustomEvent('war-measure', {
        detail: { width: Math.round(host.width), columns: host.trackCount },
      }),
    );
  }

  // ---------------------------------------------------------- lifecycle

  /** Adds the keyboard, pointer, focus and tooltip listeners and starts the size and mutation observers. @exception default-path */
  override connectedCallback(): void {
    const host = getGridSystemHost(this);
    super.connectedCallback();
    for (const type of INTERACTION_EVENTS) this.addEventListener(type, host.handleInteraction);
    if (typeof ResizeObserver !== 'undefined') {
      host.sizes = new ResizeObserver(() => host.schedule());
      host.sizes.observe(this);
    }
    if (typeof MutationObserver !== 'undefined') {
      host.mutations = new MutationObserver(() => host.schedule());
      host.mutations.observe(this, {
        childList: true,
        attributes: true,
        subtree: false,
      });
    }
    host.schedule();
  }


  /** Removes the listeners and stops the layout watchers. @exception default-path */
  override disconnectedCallback(): void {
    const host = getGridSystemHost(this);
    super.disconnectedCallback();
    for (const type of INTERACTION_EVENTS) this.removeEventListener(type, host.handleInteraction);
    host.sizes?.disconnect();
    host.mutations?.disconnect();
    cancelAnimationFrame(host.frame);
    host.frame = 0;
  }


  /** Restores the saved layout once, binds the cells and schedules a layout pass after each update. @exception default-path */
  protected override updated(changed: PropertyValues): void {
    const host = getGridSystemHost(this);
    super.updated(changed);
    if (!host.restored && this.persistKey) {
      host.restored = true;
      const saved = this.load<WarGridSystemLayout | null>(null);
      if (saved) this.setLayout(saved);
    }
    host.bind();
    host.schedule();
  }


  /** Focuses the first visible cell, which must happen synchronously. @exception sync-public-contract */
  focus(options?: FocusOptions): void {
    const host = getGridSystemHost(this);
    const first = host.cells().find((cell) => !cell.hidden);
    if (first) {
      if (first.tabIndex < 0) first.tabIndex = 0;
      first.focus(options);
    } else super.focus(options);
  }
}

defineWarElement('grid-system', WarGridSystem);

declare global {
  interface HTMLElementTagNameMap {
    'war-grid-system': WarGridSystem;
  }
}
