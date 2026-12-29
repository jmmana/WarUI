import { en as dashboardLayoutMessages } from '@warlockcode/warui-core/i18n/messages/dashboard-layout';
import { registerMessages } from '../../base/messages.js';

registerMessages('dashboard-layout', 'en', dashboardLayoutMessages);

import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { dashboardStyles } from './dashboard-styles.js';
import { defineFeatures } from '../../base/features.js';
import type { DashboardDragOptions } from './dashboard-layout-types.js';
import { WarDashboardWidget } from './war-dashboard-widget.js';
export type {
  WarDashboardBreakpoint,
  WarDashboardReflowStrategy,
  DashboardItem,
  DashboardResizeHandle,
  ChangeReason,
  DashboardChange,
  DashboardDragOptions,
  DashboardResizeHandle,
} from './dashboard-layout-types.js';
export { WarDashboardWidget };

import { getDashboardLayoutHost } from './dashboard-layout-host.js';
import { DashboardLayoutBaseGridProperties } from './dashboard-layout-base-grid-properties.js';

/**
 * @tag war-dashboard-layout
 *
 * A grid of panels that can be moved and resized with the pointer or the
 * keyboard. Panels come from `items` or from `war-dashboard-widget` children.
 * Layouts can differ per breakpoint, be derived from one another or stack.
 * `theme` picks the colours used where the page defines no `--war-color-*` token; a page token wins over it.
 * Slots named per panel: `header-<id>` replaces its title (`data-drag-handle` drags, `data-title` names it),
 * `actions-<id>` adds header actions and `grip-<id>` fills its grip.
 *
 * @fires war-layout-change - The layout previews, commits or cancels a change.
 * @fires war-drag-start - A panel was picked up.
 * @fires war-drag-end - A panel was dropped or the move cancelled.
 * @fires war-resize-start - A panel resize started.
 * @fires war-resize-end - A panel resize ended.
 * @fires war-breakpoint-change - The active breakpoint changed.
 * @fires war-stack-change - The dashboard started or stopped stacking.
 * @fires war-edit-mode-change - Edit mode changed.
 * @fires war-panel-visibility-change - Panels shown at this breakpoint changed.
 * @fires war-hidden-panel-open - A hidden panel was opened from the menu.
 * @fires war-hidden-panel-close - A hidden panel was closed.
 * @fires war-transition-start - A breakpoint transition started.
 * @fires war-transition-end - A breakpoint transition ended.
 * @fires war-theme-change - The theme changed through setTheme.
 * @fires war-density-change - `density` changed after the first draw.
 * @fires war-panel-size-class-change - A panel moved to another size class.
 * @fires war-focus-restored - Focus returned to a panel after a layout change.
 * @fires war-force-breakpoint-change - A forced breakpoint was set or cleared.
 * @csspart base - The wrapper of the kit, around the grid.
 * @csspart grid
 * @csspart subtitle
 * @csspart icon
 * @csspart lock
 * @csspart action
 * @csspart overflow
 * @csspart guides - Experimental.
 * @csspart tile
 * @csspart header
 * @csspart title
 * @csspart grip
 * @csspart body
 * @csspart handle
 * @csspart placeholder
 * @csspart hidden-menu
 * @slot - Widgets.
 * @slot placeholder - Content of the drop preview.
 * @slot empty - Shown with no panels.
 * @cssprop --war-dash-tile-bg - Panel background.
 * @cssprop --war-dash-tile-border - Panel border colour.
 * @cssprop --war-dash-radius-tile - Panel corner radius.
 * @cssprop --war-dash-handle-color - Handle colour.
 * @cssprop --war-dash-placeholder-bg - Drop preview fill.
 * @cssprop --war-dash-focus-color - Focus ring colour.
 * @cssprop --war-dash-duration-reflow - Duration of panel moves.
 * @cssprop --war-dash-gap-column - Space between columns; the `gap` property wins over it.
 * @cssprop --war-dash-gap-row - Space between rows; the `gap` property wins over it.
 * @cssprop --war-dash-padding-outer - Space around the grid; the `padding` property wins over it.
 * @cssprop --war-dash-density-scale - Scales header height and panel padding when no named density is set.
 * @cssprop --war-dash-tile-border-hover - Panel border colour while hovered or focused.
 * @cssprop --war-dash-title-font - Font of the panel header.
 * @cssprop --war-dash-title-weight - Weight of the panel title.
 * @cssprop --war-dash-radius-header - Header corner radius; follows the panel radius when unset.
 * @cssprop --war-dash-radius-focus - Panel corner radius while focused; the focus ring adds its offset.
 * @cssprop --war-dash-border-width - Width of the thin lines.
 * @cssprop --war-dash-drag-opacity - Opacity of the panel while dragged.
 * @cssprop --war-dash-header-gap - Space between the items of a header.
 * @cssprop --war-dash-handle-stroke - Line of the drawn resize corner.
 * @cssprop --war-dash-meta-size - Size of the subtitle and lock badge.
 * @cssprop --war-dash-meta-opacity - Opacity of the subtitle.
 * @cssprop --war-dash-radius-handle - Resize handle corner radius.
 * @cssprop --war-dash-radius-placeholder - Drop preview corner radius; follows the panel radius when unset.
 * @cssprop --war-dash-handle-visibility - `hidden` hides the grip and the resize handle.
 * @cssprop --war-dash-placeholder-opacity - Drop preview opacity.
 * @cssprop --war-dash-placeholder-animation - Drop preview animation, for example `war-dash-pulse 1s infinite`.
 */
export class WarDashboardLayout extends DashboardLayoutBaseGridProperties {
  static readonly suffix = 'dashboard-layout';

  static override styles = [WarKitElement.styles as never, dashboardStyles];

  /** Loaded when one of their properties is set; `dashboard-layout/full` loads all. */
  static override features = defineFeatures({
    theming: {
      props: { theme: 'auto', highContrastAuto: false, unstyled: false },
      events: ['war-theme-change'],
      load: () => import('./features/theming.js'),
    },
    styling: {
      props: { cssLayer: false, styleInjection: 'adopted' },
      load: () => import('./features/styling.js'),
    },
    pointer: {
      props: { editable: false },
      load: () => import('./features/pointer.js'),
    },
    hidden: {
      props: { hiddenPanelAccess: false, opened: '' },
      load: () => import('./features/hidden.js'),
    },
  });

  /** Pointer drag policy: handle, cancel, pointerTypes, threshold, axis, canDrop. */
  dragOptions: DashboardDragOptions = {};

  // ------------------------------------------------------ lifecycle

  override connectedCallback(): void {
    const host = getDashboardLayoutHost(this);
    super.connectedCallback();
    const mutations = new MutationObserver(() => this.requestUpdate());
    mutations.observe(this, {
      childList: true,
      attributes: true,
      subtree: false,
    });
    host.mutations = mutations;
    // A panel moved under another theme or token scope is drawn again.
    this.requestUpdate();
    const onWidget = () => this.requestUpdate();
    // The element's own transition says a page changed a spacing token.
    const onSpacing = (event: Event) => event.target === this && onWidget();
    this.addEventListener('war-widget-update', onWidget);
    // At the end: while it runs the computed values are still on their way.
    this.addEventListener('transitionend', onSpacing);
    this.addEventListener('transitioncancel', onSpacing);
    this.disposables.add(() => {
      mutations.disconnect();
      this.removeEventListener('war-widget-update', onWidget);
      this.removeEventListener('transitionend', onSpacing);
      this.removeEventListener('transitioncancel', onSpacing);
    });
  }
}

defineWarElement('dashboard-widget', WarDashboardWidget);
defineWarElement('dashboard-layout', WarDashboardLayout);
