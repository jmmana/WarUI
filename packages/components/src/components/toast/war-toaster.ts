import { toasterRegions } from './toaster-constants.js';
import { css } from 'lit';
import { TOASTER_REGION_STYLES } from './toaster-styles-region.js';
import { TOASTER_CARD_STYLES } from './toaster-styles-card.js';
import { TOASTER_MOTION_STYLES } from './toaster-styles-motion.js';
import type { CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { en as toastEnglish } from '@warlockcode/warui-core/i18n/messages/toast';
import { registerMessages } from '../../base/messages.js';
import type { WarToasterPosition, WarToasterDurationByType, WarToasterQueueOverflow, WarToasterActionDismiss, WarToasterActionDuration, WarToasterCloseButton, WarToasterActionLayout, WarToasterProgress, WarToasterStackOrder, WarToasterPauseScope, WarToasterTimerStart, WarToasterTransition, WarToasterMotion, WarToasterSize, WarToasterDensity, WarToasterPoliteness, WarToasterClassNames } from './toaster-types.js';
import { getToasterHost } from './toaster-host.js';
import { focus, focusRegion } from './toaster-focus.js';
import type { PropertyDeclarations } from 'lit';
import { ToasterBaseLayoutProperties } from './toaster-base-layout-properties.js';
import { ToasterBaseBehaviorProperties } from './toaster-base-behavior-properties.js';
import { ToasterBaseAccessibilityProperties } from './toaster-base-accessibility-properties.js';

export type { WarToasterPosition, WarToasterDurationByType, WarToasterQueueOverflow, WarToasterActionDismiss, WarToasterActionDuration, WarToasterCloseButton, WarToasterActionLayout, WarToasterProgress, WarToasterStackOrder, WarToasterPauseScope, WarToasterTimerStart, WarToasterTransition, WarToasterMotion, WarToasterSize, WarToasterDensity, WarToasterSwipeDirection, WarToasterPoliteness, WarToasterClassNames } from './toaster-types.js';
export { pseudoLocalize } from './toaster-constants.js';

registerMessages('toast', 'en', toastEnglish);

/**
 * Region that renders the toasts created with `toast()`.
 *
 * @tag war-toaster
 *
 * @fires {CustomEvent} war-toaster-group-change
 * @fires {CustomEvent} war-toaster-portal-mounted
 * @fires {CustomEvent} war-toaster-obscure-avoided
 * @fires {CustomEvent} war-toaster-region-focus
 * @fires {CustomEvent<{id:string,reason:string}>} war-toast-removed - A toast left the region.
 * @fires {CustomEvent<{id:string,action:string,data:unknown}>} war-toast-action - An action is about to run; `preventDefault()` blocks it.
 * @fires {CustomEvent<{id:string,phase:string,direction:string,distance:number}>} war-toast-swipe - Swipe progress; `preventDefault()` on `start` blocks it.
 * @csspart region - The list landmark.
 * @csspart severity - The type name, when `severity-label` is set.
 * @csspart toast - One toast; carries `data-type`, `data-state` and `data-toast-id`.
 * @csspart title - The message.
 * @csspart avatar - Image or Node before the text.
 * @csspart expand - Show more or less control for clamped text.
 * @csspart task-progress - Determinate task progress.
 * @csspart description - The secondary text.
 * @csspart action - The action button or link.
 * @fires {CustomEvent<{theme:string}>} war-toast-theme-resolved - The theme in effect changed (for example the system switched to dark).
 * @fires {CustomEvent<{text:string,politeness:string,at:number,toastId?:string}>} war-toast-announce - Text was written to a live region.
 * @fires {CustomEvent<{id?:string,detail:unknown}>} war-toast-sanitized - HTML content lost pieces to the allowlist.
 * @fires {CustomEvent<{id?:string,detail:unknown}>} war-toast-sanitize-error - A custom sanitizer failed; the text is shown.
 * @fires {CustomEvent<{id?:string,detail:unknown}>} war-toast-sanitize-missing - HTML mode was asked without a sanitizer; text is shown.
 * @fires {CustomEvent<{id?:string,detail:unknown}>} war-toast-blocked-url - An action link used a blocked scheme.
 * @csspart close - The close button.
 * @csspart progress - The countdown indicator.
 * @csspart input - The reply field.
 * @csspart error - Why an action or reply failed.
 * @csspart queued - How many toasts are waiting.
 * @cssprop --war-toaster-offset - Distance from the viewport edges.
 * @cssprop --war-toaster-offset-block - Distance from the top or bottom edge.
 * @cssprop --war-toaster-offset-inline - Distance from the side edges.
 * @cssprop --war-toaster-gap - Space between toasts.
 * @cssprop --war-toaster-safe-area-block - Overrides the device safe area, top or bottom.
 * @cssprop --war-toaster-z-index - Stacking level.
 * @cssprop --war-toast-bg - Toast background.
 * @cssprop --war-toast-fg - Toast text color.
 * @cssprop --war-toast-accent - Border and icon color; per type as `--war-toast-error-accent`.
 * @cssprop --war-toast-radius - Corner radius.
 * @cssprop --war-toast-padding - Inner space.
 * @cssprop --war-toast-shadow - Elevation.
 * @cssprop --war-toast-font-family - Font.
 * @cssprop --war-toast-title-font-weight - Title weight.
 * @cssprop --war-toast-description-font-size - Description size.
 * @cssprop --war-toast-duration-enter - Enter transition time.
 * @cssprop --war-toast-duration-exit - Exit transition time.
 * @cssprop --war-toast-easing-enter - Enter curve.
 * @cssprop --war-toast-easing-exit - Exit curve.
 * @cssprop --war-toast-focus-ring-color - Focus outline color.
 */
export class WarToaster extends ToasterBaseAccessibilityProperties {
  static override properties: PropertyDeclarations = {
    ...ToasterBaseLayoutProperties.properties,
    ...ToasterBaseBehaviorProperties.properties,
    ...ToasterBaseAccessibilityProperties.properties,
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      /* Author CSS outside these layers always wins, whatever its specificity. */
      @layer warui.reset, warui.structural, warui.theme, warui.components;
      @layer warui.components {
        ${TOASTER_REGION_STYLES}
        ${TOASTER_CARD_STYLES}
        ${TOASTER_MOTION_STYLES}
      }
    `,
  ];

  private static readonly regions = toasterRegions;

  /** Move focus into the newest toast of this region, expanding a collapsed stack. Returns false when empty. */
  focusRegion(): boolean { return focusRegion(getToasterHost(this)); }
}

defineWarElement('toaster', WarToaster);
