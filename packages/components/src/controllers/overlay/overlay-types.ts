import type { Placement } from '@floating-ui/dom';

export type OverlayMode = 'popover' | 'modal' | 'hint';
export type OverlayCloseReason =
  | 'api'
  | 'escape'
  | 'outside-pointer'
  | 'focus-leave'
  | 'native'
  | 'accept'
  | 'cancel';
export interface OverlayOptions {
  mode: OverlayMode;
  panel: () => HTMLElement | undefined;
  anchor: () => HTMLElement | undefined;
  placement?: Placement;
  offset?: number;
  /** Shift along the anchor edge, in px. */
  crossOffset?: number;
  /** CSS positioning used for the panel; fixed by default. */
  strategy?: 'fixed' | 'absolute';
  /** False leaves the panel where its own CSS puts it, such as a centred dialog. */
  position?: boolean;
  /** Skips the resize and scroll watcher when false. */
  autoReposition?: boolean;
  /** False keeps the panel in normal flow layering instead of the top layer. */
  topLayer?: boolean;
  /** Stacking order applied to the panel. */
  zIndex?: number;
  /** `false` keeps the preferred side even when it overflows. */
  flip?: boolean | undefined;
  fallbackPlacements?: Placement[] | undefined;
  /** What to use when no placement fits: the roomiest (default) or the preferred one. */
  flipStrategy?: 'best-fit' | 'first-fit' | undefined;
  shift?: boolean | undefined;
  /** Stops shifting before the layer would detach from its anchor. */
  limitShift?: boolean | undefined;
  boundary?: Element | undefined;
  collisionPadding?:
    | number
    | Partial<Record<'top' | 'right' | 'bottom' | 'left', number>>
    | undefined;
  onPlacement?: ((placement: Placement) => void) | undefined;
  arrow?: () => HTMLElement | undefined;
  dismissEscape?: boolean;
  dismissPointer?: boolean;
  dismissFocus?: boolean;
  focusItems?: () => readonly HTMLElement[];
  /** CSS selector of outside elements that must not dismiss the overlay. */
  ignore?: string | undefined;
}

export interface OpenLayer {
  panel: HTMLElement;
  anchor: HTMLElement;
  popover: string | null;
  inert: boolean;
  cleanup?: () => void;
  unlock?: () => void;
}
