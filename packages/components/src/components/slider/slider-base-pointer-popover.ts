import { type WarSliderInteractionCause } from './slider-event-types.js';
import { type NormalizedSliderZone } from './slider-model.js';
import { type TemplateResult, nothing } from 'lit';
import { getPortalContainer, getPortalRoot } from './slider-observers.js';
import { getSliderHost } from './slider-host.js';
import { handlePopoverCall } from './slider-optional-calls.js';
import { handleRetry } from './slider-interaction-reset.js';
import { WarSlider } from './war-slider.js';
import { SliderLocaleThemeBase } from './slider-base-locale-theme.js';

/** Holds the drag, key repeat, hold, wheel, linked-slider, popover and portal members of the slider. */
export class SliderPointerPopoverBase extends SliderLocaleThemeBase {
  private activePointerId: number | null = null;

  private dragStartRaw = 0;

  private dragStartExternal: number | string | Date = 0;

  private dragStartClientX = 0;

  private dragStartClientY = 0;

  private dragOffsetPx = 0;

  private dragCause: WarSliderInteractionCause = 'pointer';

  private isDragChanged = false;

  private precisionAnchorRaw: number | null = null;

  private precisionAnchorPos = 0;

  private touchPending: {
    pointerId: number;
    startX: number;
    startY: number;
    track: HTMLElement;
    cause: WarSliderInteractionCause;
  } | null = null;

  private jumpTimer: number | null = null;

  private wheelDeltaAcc = 0;

  private wheelResetTimer: number | null = null;

  private isKeyRepeating = false;

  private keyRepeatStartRaw = 0;

  private keyRepeatStartExternal: number | string | Date = 0;

  private isKeyRepeatChanged = false;

  private repeatDelayTimer: number | null = null;

  private repeatIntervalTimer: number | null = null;

  private buttonActiveDir: -1 | 1 | null = null;

  private buttonStartRaw = 0;

  private buttonStartExternal: number | string | Date = 0;

  private isButtonChanged = false;

  private isButtonPointerHandled = false;

  private holdTimer: number | null = null;

  private holdStartedAt = 0;

  private holdStartRaw = 0;

  private holdStartExternal: number | string | Date = 0;

  private holdSource: 'pointer' | 'keyboard' | null = null;

  private holdPointerId: number | null = null;

  private holdLastMilestone = 0;

  private lastFeedbackAt = 0;

  private audioCtx: AudioContext | null = null;

  private isSyncing = false;

  private linkedEl: HTMLElement | null = null;

  private resizeObserver: ResizeObserver | null = null;

  private lastActiveZone: NormalizedSliderZone | null = null;

  private isPopoverOutsideBound = false;

  private portalHostEl: HTMLDivElement | null = null;

  private portalShadowRoot: ShadowRoot | null = null;

  private portalCleanupTheme: (() => void) | null = null;

  private portalTargetContainer: HTMLElement | null = null;

  private lastPortalPopoverTemplate: TemplateResult | typeof nothing = nothing;

  private registeredLinkGroup = '';

  private registeredLinkRoot: Node | null = null;

  private isRebalancing = false;

  private dragTrackRect: DOMRect | null = null;

  /** Returns the resolved portal container element when `floating`, `popoverOpen`, and `container` are active. */
  getPortalContainer(): HTMLElement | null { return getPortalContainer(getSliderHost(this)); }

  /** Returns the scoped ShadowRoot of the active portal host, or `null` when not portalled. */
  getPortalRoot(): ShadowRoot | null { return getPortalRoot(getSliderHost(this)); }

  private getLinkedPeers(): WarSlider[] { return (this.feature<typeof import('./features/link-group.js')>('linkGroup')?.getLinkedPeers(getSliderHost(this)) ?? []) as never; }

  private computeLinkedRebalance(desiredRaw: number): { activeValue: number; peerUpdates: Array<{ peer: WarSlider; value: number }>; constrained: boolean; } | null { return (this.feature<typeof import('./features/link-group.js')>('linkGroup')?.computeLinkedRebalance(getSliderHost(this), desiredRaw) ?? null) as never; }

  private applyLinkedPeerUpdates(updates: Array<{ peer: WarSlider; value: number }>,): void { this.feature<typeof import('./features/link-group.js')>('linkGroup')?.applyLinkedPeerUpdates(getSliderHost(this), updates as never); }

  private readonly handleLinkedInput = (event: Event): void => this.feature<typeof import('./features/linked-element.js')>('linkedElement')?.handleLinkedInput(getSliderHost(this), event);

  private readonly handleLinkedChange = (event: Event): void => this.feature<typeof import('./features/linked-element.js')>('linkedElement')?.handleLinkedChange(getSliderHost(this), event);

  private readonly handleHostWheel = (event: WheelEvent): void => this.feature<typeof import('./features/wheel.js')>('wheel')?.handleHostWheel(getSliderHost(this), event);

  /** Dispatches `war-slider-retry` and recovers from a submission or boundary error. */
  retry(): void { handleRetry(getSliderHost(this)); }

  /** Opens the floating popover panel (when `floating` is enabled). */
  openPopover(): void { const host = getSliderHost(this); handlePopoverCall(host, (floating) => floating.openPopover(host)); }

  /** Closes the floating popover panel and optionally restores focus to the trigger button. */
  closePopover(restoreFocus = true): void { const host = getSliderHost(this); handlePopoverCall(host, (floating) => floating.closePopover(host, restoreFocus)); }

  private readonly handleDocumentPointerDown = (event: PointerEvent): void => this.feature<typeof import('./features/floating.js')>('floating')?.handleDocumentPointerDown(getSliderHost(this), event);

  private static getPortalCssText(): string {
    const out: string[] = [];
    const walk = (styles: unknown): void => {
      if (!styles) return;
      if (Array.isArray(styles)) {
        for (const item of styles) walk(item);
      } else if (typeof styles === 'object' && 'cssText' in styles) {
        out.push(String((styles as { cssText: string }).cssText));
      }
    };
    walk(WarSlider.styles);
    return out.join('\n');
  }
}
