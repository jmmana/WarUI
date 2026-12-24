import {
  html,
  nothing,
  type CSSResultGroup,
  type PropertyDeclaration,
  type PropertyValues,
} from 'lit';
import { getMotionDuration } from '../../functions/popup/get-motion-duration.js';
import { defineFeatures } from '../../base/features.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { loadPopoverOnUse } from './popover-surface-loader.js';
import {
  POPOVER_COUNTS,
  POPOVER_FACTORIES,
  POPOVER_REGISTRY,
} from './popover-shared.js';
import { resolveDataAdapter } from './popover-adapter-resolve.js';
import { popoverStyles } from './popover-styles.js';
import type * as Theme from './features/theme.js';
import { en as popoverEnglish } from '@warlockcode/warui-core/i18n/messages/popover';
import { registerMessages } from '../../base/messages.js';
import './popover-types.js';
import { WarPopoverBaseRenderPanel } from './popover-base-render-panel.js';
import { getPopoverHost } from './popover-host.js';

registerMessages('popover', 'en', popoverEnglish);

/**
 * Floating panel attached to an anchor: details, menus, forms, confirmations and tours.
 * Put the anchor in the `trigger` slot or point `anchor` at any element.
 * @tag war-popover
 * @slot - Panel body.
 * @slot trigger - Element that opens the popover.
 * @slot header - Replaces the heading.
 * @slot footer - Footer content.
 * @slot empty - Shown when the item list is empty.
 * @fires {CustomEvent<WarPopoverOpenChangeDetail>} war-open-change - The popover opened or closed, or asks to in controlled mode.
 * @fires {CustomEvent<WarPopoverOpenChangeDetail>} war-before-open - Cancel it to keep the popover closed.
 * @fires {CustomEvent<WarPopoverOpenChangeDetail>} war-before-close - Cancel it to keep the popover open.
 * @fires {CustomEvent<WarPopoverOpenChangeDetail>} war-after-open - The opening transition ended.
 * @fires {CustomEvent<WarPopoverOpenChangeDetail>} war-after-close - The closing transition ended.
 * @fires {CustomEvent<{reason: string}>} war-blocked - Opening was refused.
 * @fires {CustomEvent<{id: string}>} war-action - A footer action ran.
 * @fires {CustomEvent<{id: string}>} war-select - A list item was chosen.
 * @fires {CustomEvent<void>} war-confirm - The confirm button was pressed.
 * @fires {CustomEvent<void>} war-cancel - The cancel button was pressed.
 * @fires {CustomEvent<{value: string}>} war-change - The picker value changed.
 * @fires {CustomEvent<{step: number}>} war-step - The tour moved.
 * @fires {CustomEvent<{error: string}>} war-error - Lazy content or an action failed.
 * @fires {CustomEvent<{message: string}>} war-announce - Text was sent to the live region.
 * @csspart panel - The floating surface.
 * @csspart header - Header row.
 * @csspart heading - Heading text.
 * @csspart body - Scrollable body.
 * @csspart footer - Footer row.
 * @csspart arrow - Pointer arrow.
 * @csspart item - One menu or list item.
 * @csspart backdrop - Dimmed page behind a modal popover.
 */
export class WarPopover extends WarPopoverBaseRenderPanel {
  /** Loaded when its properties are set; `full` loads all. */
  static override features = defineFeatures({
    items: {
      props: { items: undefined },
      load: () => import('./features/items.js'),
    },
    picker: {
      props: { picker: 'none' },
      load: () => import('./features/picker.js'),
    },
    drag: {
      props: { movable: false, swipeToClose: false },
      load: () => import('./features/drag.js'),
    },
    footer: {
      props: { variant: 'default', actions: undefined, steps: undefined },
      load: () => import('./features/footer.js'),
    },
    theme: {
      props: { brand: '', accentPalette: '' },
      load: () => import('./features/theme.js'),
    },
  });

  static override styles: CSSResultGroup = [WarElement.styles, popoverStyles];

  /** True once the app sets `duration`, by property or attribute: the token then stays out. */
  private isAppDuration = false;

  override requestUpdate(name?: PropertyKey, oldValue?: unknown, options?: PropertyDeclaration): void {
    if (name === 'duration') this.isAppDuration = true;
    super.requestUpdate(name, oldValue, options);
  }

  /** Creates the popover element. */
  constructor() {
    super();
    Object.assign(this, {} satisfies Partial<Record<string, unknown>>);
  }

  /** Registers options for a popover that is created the first time it is opened by name. */
  static registerPopover(name: string, options: Partial<WarPopover>): void {
    POPOVER_FACTORIES.set(name, options);
  }

  /** Opens the popover registered under `name`, optionally next to `anchor`. */
  static openByName(name: string, anchor?: Element): WarPopover | undefined {
    let found = POPOVER_REGISTRY.get(name);
    const options = POPOVER_FACTORIES.get(name);
    if (!found && options) {
      found = document.createElement('war-popover') as WarPopover;
      Object.assign(found, { trigger: 'manual' }, options, { name });
      document.body.append(found);
      POPOVER_REGISTRY.set(name, found);
    }
    if (!found) return undefined;
    if (anchor) found.anchor = anchor;
    void found.show();
    return found;
  }

  /** Restores the saved signature when the element connects. */
  override connectedCallback(): void {
    const host = getPopoverHost(this);
    super.connectedCallback();
    host.unsubscribeConfig = WarUIConfig.subscribe(() => this.requestUpdate());
    POPOVER_COUNTS.instances++;
    if (this.name) POPOVER_REGISTRY.set(this.name, this);
    void this.updateComplete.then(() => {
      if (!this.isConnected) return;
      host.setAnchorBinding();
      // The first pointer or focus on the trigger downloads the positioning code.
      for (const target of [this, host.anchorElement])
        if (target) loadPopoverOnUse(target);
      host.bound = true;
      if (this.defaultOpen) host.request(true, 'load');
      else if (this.openOnLoad && !host.dismissedBefore())
        host.openTimer = setTimeout(
          () => void this.show('load'),
          this.openDelay,
        );
      if (this.open && !host.present) host.applyMount();
    });
  }

  /** Aborts any handoff in progress when the element disconnects. */
  override disconnectedCallback(): void {
    const host = getPopoverHost(this);
    host.unsubscribeConfig?.();
    host.unsubscribeConfig = undefined;
    POPOVER_COUNTS.instances--;
    if (POPOVER_REGISTRY.get(this.name) === this)
      POPOVER_REGISTRY.delete(this.name);
    host.clearTimers();
    host.bound = false;
    host.unbindAnchor();
    host.unmount(true);
    host.abort?.abort();
    super.disconnectedCallback();
  }

  /** Applies theme and data changes before an update. */
  protected override willUpdate(changed: PropertyValues): void {
    // Read once per opening, so closing keeps the same duration.
    // `window`, not Lit's isServer: that is also true in the node build the DOM tests use.
    if (typeof window !== 'undefined' && this.open && changed.has('open') && !this.isAppDuration) {
      this.duration = getMotionDuration(this, 150);
      this.isAppDuration = false;
    }
    const host = getPopoverHost(this);
    host.renders++;
    this.feature<typeof Theme>('theme')?.applyTheme(this);
    if (changed.has('rawData') || changed.has('dataAdapter')) {
      const adapter = resolveDataAdapter(this);
      if (adapter && this.rawData !== undefined) {
        const model = adapter.toModel(this.rawData);
        this.heading = model.heading;
        this.content = model.content;
        this.items = model.items;
      }
    }
    if (changed.has('loadContent')) host.loaded = false;
  }

  /** Registers the name and rebinds the anchor when its settings change. */
  protected override updated(changed: PropertyValues): void {
    const host = getPopoverHost(this);
    if (changed.has('name') && this.name) POPOVER_REGISTRY.set(this.name, this);
    if (
      host.bound &&
      ['anchor', 'trigger', 'variant', 'pattern', 'stepIndex'].some((key) =>
        changed.has(key),
      )
    )
      host.setAnchorBinding();
    if (changed.has('anchor') && host.anchorElement)
      loadPopoverOnUse(host.anchorElement);
    if (changed.has('open')) {
      if (this.open) {
        if (!host.anchorElement) host.setAnchorBinding();
        host.applyMount();
      } else host.unmount();
    } else if (host.present && this.open) {
      if (
        ['stepIndex', 'anchorPoint', 'anchorRect', 'anchor'].some((key) =>
          changed.has(key),
        )
      ) {
        host.teardownOpen();
        void this.updateComplete.then(() => host.openPanel());
      } else if (
        [
          'placement',
          'offset',
          'alignOffset',
          'arrow',
          'matchWidth',
          'maxHeight',
          'dock',
          'content',
          'items',
        ].some((key) => changed.has(key))
      )
        void this.reposition();
    }
  }

  /** Renders the slot for the anchor and the panel. */
  override render(): unknown {
    const host = getPopoverHost(this);
    const step = this.steps?.[this.stepIndex];
    const heading = step?.heading ?? this.heading;
    const shown = host.present || this.inline;
    return html`${host.renderTrigger()}
      ${
        shown && (this.backdrop || this.modal) && !this.spotlight
          ? html`<div part="backdrop"></div>`
          : nothing
      }
      ${shown && this.spotlight ? html`<div part="spotlight"></div>` : nothing}
      ${host.renderPanel(shown, heading)}
      <span
        part="live"
        aria-live=${this.variant === 'validation' || this.announce === 'assertive' ? 'assertive' : 'polite'}
      ></span>`;
  }
}

defineWarElement('popover', WarPopover);

export {
  type WarPopoverPlacement,
  type WarPopoverReason,
  type WarPopoverVariant,
  type WarPopoverPattern,
  type WarPopoverPicker,
  type WarPopoverSize,
  type WarPopoverElevation,
  type WarPopoverSeverity,
  type WarPopoverShape,
  type WarPopoverTheme,
  type WarPopoverMotion,
  type WarPopoverAnnounce,
  type WarPopoverDock,
  type WarPopoverPoint,
  type WarPopoverRect,
  type WarPopoverItem,
  type WarPopoverAction,
  type WarPopoverStep,
  type WarPopoverOpenChangeDetail,
  type WarPopoverState,
  type WarPopoverStats,
} from './popover-types.js';
