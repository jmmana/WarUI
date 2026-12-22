import { type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { defineFeatures, loadFeature } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { isInUiConfig, syncUiConfig } from '../../base/ui-config-providers.js';
import { resizableBoxStyles } from './resizable-box-styles.js';
import { en as resizableBoxMessages } from '@warlockcode/warui-core/i18n/messages/resizable-box';
import { registerMessages } from '../../base/messages.js';
import { type WarResizableBoxSize } from './resizable-box-types.js';
import { PROVIDED } from './resizable-box-values.js';

registerMessages('resizable-box', 'en', resizableBoxMessages);

import { getResizableBoxHost } from './resizable-box-host.js';
import { ResizableBoxBaseProperties } from './resizable-box-base-properties.js';

/**
 * @tag war-resizable-box
 *
 * A box the user can resize with pointer, touch or keyboard. Its children
 * are the content.
 *
 * @fires war-resize-start - Cancelable; a resize is about to start.
 * @fires war-resize - The size is changing; detail has deltaX and deltaY.
 * @fires war-resize-end - The resize finished.
 * @fires war-resize-cancel - The resize was cancelled with Escape.
 * @csspart container
 * @csspart content
 * @csspart handle
 * @csspart badge
 * @slot - The content of the box.
 * @cssprop --war-resi-border-width - Border width.
 * @cssprop --war-resi-radius - Corner radius.
 * @cssprop --war-resi-handle-active - Handle colour while resizing.
 * @cssprop --war-resi-focus-ring - Focus ring colour.
 */
export class WarResizableBox extends ResizableBoxBaseProperties {
  /** Marks the box as constructed. @exception default-path */
  constructor() {
    super();
    getResizableBoxHost(this).constructed = true;
  }

  static readonly suffix = 'resizable-box';


  static override styles = [WarKitElement.styles as never, resizableBoxStyles];

  /**
   * `drag` loads on the first pointer drag, `provider` inside a
   * `<war-ui-config>`; `resizable-box/full` loads all.
   */
  static override features = defineFeatures({
    drag: { props: [], load: () => import('./features/drag.js') },
    provider: { props: [], load: () => import('./features/provider.js') },
  });




  /** Records the provided properties the page set, then requests the update. @exception default-path */
  override requestUpdate(
    name?: PropertyKey,
    oldValue?: unknown,
    options?: Parameters<WarKitElement['requestUpdate']>[2],
  ): void {
    const host = getResizableBoxHost(this);
    if (
      host.constructed &&
      !host.applyingProvider &&
      typeof name === 'string' &&
      PROVIDED.includes(name as (typeof PROVIDED)[number])
    )
      host.explicit.add(name);
    super.requestUpdate(name, oldValue, options);
  }


  // -------------------------------------------------------- lifecycle

  /** Applies the provider values, restores the saved size and starts the size and window watchers. @exception default-path */
  override connectedCallback(): void {
    const host = getResizableBoxHost(this);
    super.connectedCallback();
    host.applyProvider();
    this.disposables.add(syncUiConfig(host.applyProvider));
    // Defines `<war-ui-config>`, only for a box inside one.
    if (isInUiConfig(this)) void loadFeature(this, 'provider');
    // Sizes are applied before the first paint, so nothing shifts.
    host.initial ??= {
      width: this.width === null ? '' : String(this.width),
      height: this.height === null ? '' : String(this.height),
    };
    if (!host.restored && this.storageKey) {
      host.restored = true;
      try {
        const saved = JSON.parse(
          localStorage.getItem(`war-resizable-box:${this.storageKey}`) ??
            'null',
        ) as WarResizableBoxSize | null;
        if (
          saved &&
          Number.isFinite(saved.width) &&
          Number.isFinite(saved.height)
        )
          host.chosen = { width: saved.width, height: saved.height };
      } catch {
        // A broken saved value is ignored.
      }
    }
    host.sync();
    if (typeof ResizeObserver !== 'undefined') {
      host.sizes = new ResizeObserver(() => this.requestUpdate());
      host.sizes.observe(this);
    } else {
      // Without ResizeObserver the badge follows window changes.
      globalThis.addEventListener?.('resize', host.onWindow);
    }
  }


  /** Stops the size and window watchers. @exception default-path */
  override disconnectedCallback(): void {
    const host = getResizableBoxHost(this);
    super.disconnectedCallback();
    host.sizes?.disconnect();
    host.sizes = undefined;
    globalThis.removeEventListener?.('resize', host.onWindow);
    clearTimeout(host.announceTimer);
    host.handleDragStop(false);
  }


  /** Syncs the derived state before each update. @exception default-path */
  protected override willUpdate(changed?: PropertyValues): void {
    const host = getResizableBoxHost(this);
    super.willUpdate(changed);
    host.sync();
  }


  /** Warns about configuration problems once and mirrors the resize state in attributes after each update. @exception default-path */
  protected override updated(changed: PropertyValues): void {
    const host = getResizableBoxHost(this);
    if (!host.warnedDiagnostics && this.hasUpdated) {
      host.warnedDiagnostics = true;
      for (const diagnostic of this.getConfigDiagnostics()) {
        devWarn('war-resizable-box', diagnostic.message);
        this.send('dev-warning', diagnostic);
      }
    }
    super.updated(changed);
    this.toggleAttribute('data-war-resizing', host.resizing);
    this.setAttribute('data-war-variant', this.variant);
    this.setAttribute('data-war-handles', host.activeHandles.join(' '));
  }
}

defineWarElement('resizable-box', WarResizableBox);

declare global {
  interface HTMLElementTagNameMap {
    'war-resizable-box': WarResizableBox;
  }
}

export { type WarResizableBoxSize, type WarResizableBoxPreset, type WarResizableBoxDiagnostic } from './resizable-box-types.js';
